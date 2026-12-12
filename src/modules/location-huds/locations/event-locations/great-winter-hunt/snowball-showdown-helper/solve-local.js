import { solveBoard } from './solver';

// The board's width when the game never puts a shape in its last column. Boards are 11 wide, but
// no shape has covered the 11th column on any finished board, normal or Deluxe, though hunters throw
// there, so it's treated as empty. The api's solver does the same, around its copy of solver.js,
// which is kept identical to this one.
const EMPTY_LAST_COLUMN_WIDTH = 11;

/**
 * Solve a board locally, with the game's always-empty tiles ruled out.
 *
 * @param {Object} game The `snowball_showdown_game` object from the game.
 *
 * @return {Object} The solver result.
 */
const solveLocal = (game) => {
  const rows = game?.board_rows || [];
  const width = Math.max(0, ...rows.map((row) => row?.data?.length || 0));
  if (EMPTY_LAST_COLUMN_WIDTH !== width) {
    return solveBoard(game);
  }

  const empty = [];
  const boardRows = rows.map((row) => ({
    ...row,
    data: (row?.data || []).map((tile, column) => {
      if (width - 1 !== column || (tile?.status && 'available' !== tile.status)) {
        return tile;
      }

      empty.push(tile.value);
      return { ...tile, status: 'miss' };
    }),
  }));

  const result = solveBoard({ ...game, board_rows: boardRows });
  if (!result.ok) {
    return result;
  }

  // Given to the solver as misses, they're still untouched, so they get a chance too: none.
  for (const value of empty) {
    result.tiles[value] = { chance: 0, possible: false, shapes: [] };
  }

  return result;
};

// How the always-empty column is shaded, so the board doesn't give away that it's empty: a share
// of the tile beside it, capped well under the best chance so it never reads as worth a throw.
const EMPTY_COLUMN_SHARE = 0.35;
const EMPTY_COLUMN_CAP = 0.2;

/**
 * Give the always-empty column's untouched tiles a low chance taken from the tile beside them, like
 * a board's edge usually gets. It's display only: they're never picked as the best throw.
 *
 * @param {Object} result The local solver's result.
 * @param {Object} game   The `snowball_showdown_game` object from the game.
 *
 * @return {Object} The result, with the column shaded.
 */
const shadeEmptyColumn = (result, game) => {
  const rows = game?.board_rows || [];
  const width = Math.max(0, ...rows.map((row) => row?.data?.length || 0));
  if (!result?.ok || EMPTY_LAST_COLUMN_WIDTH !== width) {
    return result;
  }

  const tiles = { ...result.tiles };
  const cap = result.bestChance * EMPTY_COLUMN_CAP;
  for (const row of rows) {
    const tile = row?.data?.[width - 1];
    const beside = tiles[row?.data?.[width - 2]?.value];
    if (!tile || (tile.status && 'available' !== tile.status) || !beside?.possible || beside.chance <= 0) {
      continue;
    }

    const scale = Math.min(beside.chance * EMPTY_COLUMN_SHARE, cap) / beside.chance;
    tiles[tile.value] = {
      chance: beside.chance * scale,
      possible: true,
      shapes: beside.shapes.map((shape) => ({ ...shape, chance: shape.chance * scale })),
    };
  }

  return { ...result, tiles };
};

export { shadeEmptyColumn, solveLocal };
