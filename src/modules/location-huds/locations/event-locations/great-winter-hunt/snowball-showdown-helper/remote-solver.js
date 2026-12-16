import { cacheGetNoExpiration, cacheSetNoExpiration, debuglog, getFlag } from '@utils';

import { suggestedThrow } from './hints';
import { getShapeType, shapes as knownShapes } from './shapes';

// The api solves boards with its own copy of the solver, so the algorithm can change without an
// extension release. It's sent the game so far (each throw and its result), not only the tiles.
const solveUrl = 'https://api.mouse.rip/snowball-solver';
const storageKey = 'snowball-showdown-board';

// The local solver's answer is already showing, so a slow answer is only dropped.
const solveTimeout = 5000;

const statusCodes = { available: '.', hit: 'h', miss: 'm', complete: 'c' };

let board = null;
let loading = null;

/**
 * Whether to ask the api to solve boards. It's asked unless the no-remote-snowball-solver flag is set.
 *
 * @return {boolean} Whether to ask.
 */
const isRemoteSolverEnabled = () => !getFlag('no-remote-snowball-solver');

/**
 * Read the tiles out of the game's data, row by row.
 *
 * @param {Object} game The `snowball_showdown_game` object from the game.
 *
 * @return {Object|null} The width, height, a status code for each tile, the found shapes, and
 *                       each tile's `value` (what the game calls it) by position, and back.
 */
const readTiles = (game) => {
  const rows = (game?.board_rows || []).map((row) => row?.data || []);
  const height = rows.length;
  const width = Math.max(0, ...rows.map((row) => row.length));
  if (!height || !width || rows.some((row) => row.length !== width)) {
    return null;
  }

  const codes = [];
  const found = [];
  const values = [];
  const indexByValue = new Map();
  rows.forEach((row, r) => {
    row.forEach((tile, c) => {
      const index = r * width + c;
      codes.push(statusCodes[tile?.status || 'available'] || '.');
      values[index] = tile?.value;
      indexByValue.set(String(tile?.value), index);
      if (tile?.shape) {
        found.push({ tile: index, shape: String(tile.shape), map_type: String(tile.map_type || '') });
      }
    });
  });

  return { width, height, tiles: codes.join(''), found, values, indexByValue };
};

/**
 * Get a reward's shape type.
 *
 * @param {Object} reward A reward from the game's `rewards` list.
 *
 * @return {string} The type.
 */
const readShapeType = (reward) => getShapeType(reward) || `${reward?.type || 'unknown'}`.toLowerCase().replaceAll(/[^a-z_]/g, '');

/**
 * Whether the game's board is the current one: the same size and shapes, with nothing that was
 * thrown at gone back to untouched.
 *
 * @param {Object}   read   The tiles, from readTiles.
 * @param {string[]} shapes The shapes.
 *
 * @return {boolean} Whether it's the same board.
 */
const isSameBoard = (read, shapes) => {
  if (!board || board.width !== read.width || board.height !== read.height || JSON.stringify(board.shapes) !== JSON.stringify(shapes)) {
    return false;
  }

  return [...board.tiles].every((code, index) => '.' === code || '.' !== read.tiles[index]);
};

/**
 * Build the solve request for the current board.
 *
 * @return {Object} The payload.
 */
const makePayload = () => ({
  format: 1,
  id: board.id,
  version: mhImprovedVersion,
  width: board.width,
  height: board.height,
  upgraded: board.upgraded,
  shapes: board.shapes,
  remaining: board.remaining,
  start: board.start,
  tiles: board.tiles,
  throws: board.throws,
  found: board.found,
  complete: board.complete,
  // Read the suggested throw separately from the maximum used for the heatmap.
  supportsPlanner: true,
  beta: true,
});

/**
 * Ask the api to solve a board.
 *
 * @param {string} body The solve request, from makePayload, as JSON.
 *
 * @return {Promise<Object|null>} The api's answer, or null without one.
 */
const requestSolve = async (body) => {
  try {
    // Plain text, so the browser sends it without a preflight.
    const response = await fetch(solveUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body,
      signal: AbortSignal.timeout(solveTimeout),
    });

    return response.ok ? await response.json() : null;
  } catch (error) {
    debuglog('snowball-showdown', 'Remote solver failed', error);
    return null;
  }
};

/**
 * Load the current board from the last visit, so its throws carry on after a reload. Every
 * response waits on the same load, so one that comes in while it's running can't skip it.
 *
 * @return {Promise<void>} Resolves once the board is loaded.
 */
const loadBoard = () => {
  loading ||= (async () => {
    try {
      const stored = await cacheGetNoExpiration(storageKey, null);
      if (stored?.id && !board) {
        board = stored;
      }
    } catch (error) {
      debuglog('snowball-showdown', 'Loading the saved board failed', error);
    }
  })();

  return loading;
};

/**
 * Get the api's solve for a Snowball Showdown response. The board's throws are kept up to date
 * first, starting a new board or adding the throw that was just made, since the api is sent them.
 *
 * @param {Object} game    The `snowball_showdown_game` object from the game.
 * @param {Object} request The request's form data.
 *
 * @return {Promise<Object|null>} The api's answer, or null without one.
 */
const getRemoteSolve = async (game, request = {}) => {
  if (!isRemoteSolverEnabled()) {
    return null;
  }

  await loadBoard();

  // The answer to the throw that clears a board may already say it's no longer active.
  const read = readTiles(game);
  if (!read || !(game.is_active || game.is_complete)) {
    return null;
  }

  const shapes = (game.rewards || []).map(readShapeType);
  const isNewGame = 'start_game' === request.action || 'start_upgraded_game' === request.action;
  if (isNewGame || !isSameBoard(read, shapes)) {
    board = {
      id: crypto.randomUUID(),
      width: read.width,
      height: read.height,
      upgraded: Boolean(game.is_upgraded),
      shapes,
      start: read.tiles,
      throws: [],
    };
  }

  if ('make_guess' === request.action) {
    const index = read.indexByValue.get(String(request.guess));
    const thrown = board.throws.some(([tile]) => tile === index);
    const result = read.tiles[index];
    if (undefined !== index && !thrown && '.' === board.start[index] && '.' !== result) {
      board.throws.push([index, result]);
    }
  }

  board.tiles = read.tiles;
  board.remaining = (game.rewards || []).filter((reward) => 'complete' !== reward.status).map(readShapeType);
  board.found = read.found;
  board.complete = Boolean(game.is_complete);

  // Another response can change the board while the save runs, so this one's request is made first.
  const body = JSON.stringify(makePayload());
  await cacheSetNoExpiration(storageKey, board);

  return requestSolve(body);
};

/**
 * Turn the remote solver's answer into the local solver's result, if it's for the board as it is now.
 *
 * @param {Object|null} answer The remote solver's answer.
 * @param {Object}      game   The `snowball_showdown_game` object from the game.
 *
 * @return {Object|null} The result, keyed by the game's tile values, or null if it doesn't fit.
 */
const toLocalResult = (answer, game) => {
  const read = readTiles(game);
  if (!answer?.ok || !read || answer.state !== read.tiles) {
    return null;
  }

  const tiles = {};
  for (const [index, tile] of Object.entries(answer.tiles || {})) {
    const value = read.values[Number(index)];
    if (undefined === value) {
      return null;
    }

    tiles[value] = {
      chance: tile.chance,
      possible: tile.possible,
      shapes: (tile.shapes || []).map(({ type, chance }) => ({ type, name: knownShapes[type]?.name || type, chance })),
    };
  }

  return {
    ok: true,
    tiles,
    ...suggestedThrow(answer, read.values),
    bestChance: answer.bestChance,
    approximate: Boolean(answer.approximate),
    algorithm: answer.algorithm,
    placements: answer.placements,
    comparison: answer.comparison ? { pick: read.values[answer.comparison.pick], runner: read.values[answer.comparison.runner] } : null,
  };
};

export { getRemoteSolve, toLocalResult };
