import { addOnboardingTip, addStyles, debuglog, getSetting, makeElement, onRequest, saveSetting } from '@utils';

import { drawOutlines, formatChance, TOP_PICK_SHARE } from './hints';
import { getRemoteSolve, toLocalResult } from './remote-solver';
import { shadeEmptyColumn, solveLocal } from './solve-local';

import styles from './styles.css';

const enabledSetting = 'location-huds.snowball-showdown-solver';
const showAllSetting = 'location-huds.snowball-showdown-show-all';

// A tile at or above this chance is a sure hit, and gets its own color.
const SURE_HIT = 0.995;

// How long to wait for the remote solver before showing the local answer.
const REMOTE_WAIT = 200;

// The most tiles that always show their chance.
const MAX_TOP_PICKS = 3;

// Tiles are colored in steps by how their chance compares to the best tile's, so the
// ranking reads at a glance. Each entry is the smallest share of the best chance for that step.
const LEVELS = [0.9, 0.7, 0.5, 0.25];

/**
 * Get a tile's color step, from 5 (as good as the best) down to 1.
 *
 * @param {number} chance     The tile's chance.
 * @param {number} bestChance The best tile's chance.
 *
 * @return {number} The step, or 0 when there's no chance.
 */
const getLevel = (chance, bestChance) => {
  if (chance <= 0 || bestChance <= 0) {
    return 0;
  }

  const share = chance / bestChance;
  const index = LEVELS.findIndex((min) => share >= min);

  return -1 === index ? 1 : LEVELS.length + 1 - index;
};

let lastGame = null;

// Reuse this board's local solve when an older API response omits placements.
let localResult = null;

// The remote solver's latest answer. It's only shown when the api prefers it and it's for the board as it is now.
let remoteAnswer = null;

// Whether a snowball's been thrown and the game hasn't replied yet. Redraws keep the chances dimmed until it does.
let isThrowPending = false;

// Whether the remote solver hasn't answered for the latest game data yet.
let isRemotePending = false;

// The game data and best tiles last drawn, to spot the best tile moving when the remote answer lands.
let lastDrawn = { game: null, best: '' };

// The pending redraw that shows the local answer if the remote one is slow.
let localTimer = null;

// Whether tsitu's Snowball Showdown Helper userscript has marked a board this page load.
let hasUserscript = false;

/**
 * Check for the marks tsitu's Snowball Showdown Helper userscript leaves on the board.
 *
 * @param {HTMLElement} view The Snowball Showdown view.
 *
 * @return {boolean} Whether the userscript is running.
 */
const detectUserscript = (view) => {
  hasUserscript ||= Boolean(view.querySelector('.snowball-tile-target, #title-span-data, [tsitu-click-listener]'));
  return hasUserscript;
};

/**
 * Undo the userscript's marks, so the two helpers don't draw over each other.
 *
 * @param {HTMLElement} view The Snowball Showdown view.
 */
const clearUserscript = (view) => {
  view.querySelectorAll('.snowball-tile-target, #title-span-data').forEach((el) => el.remove());
  view.querySelectorAll('.snowballShowdownView-board-row-cell[title^="Score:"]').forEach((el) => el.removeAttribute('title'));

  // It greys out tiles it rules out with the game's disabled class, and keeps them clickable.
  view.querySelectorAll('.snowballShowdownView-board-row-cell.available.disabled').forEach((el) => {
    if ('auto' === el.style.pointerEvents) {
      el.classList.remove('disabled');
      el.style.removeProperty('pointer-events');
    }
  });
};

/**
 * Describe a tile for its tooltip.
 *
 * @param {Object}  tile        The tile from the solver.
 * @param {boolean} approximate Whether the chances were sampled rather than counted.
 *
 * @return {string} The description.
 */
const describeTile = (tile, approximate = false) => {
  if (!tile.possible) {
    return 'No hidden shape fits here';
  }

  const likely = tile.shapes
    .slice(0, 3)
    .map((shape) => `${shape.name} ${formatChance(shape.chance)}`)
    .join(', ');

  return `${approximate ? 'About ' : ''}${formatChance(tile.chance)} chance of a hit${likely ? ` (${likely})` : ''}`;
};

/**
 * Get the tiles worth throwing at next: the best one, plus up to two runners-up that are close to it.
 * When more tiles tie for the best than can be shown, none are picked, since no tile stands out.
 *
 * @param {Object} result The solver result.
 *
 * @return {string[]} The picked tiles' indexes, best first.
 */
const getTopPicks = (result) => {
  if (result.bestChance <= 0 || result.best.length > MAX_TOP_PICKS) {
    return [];
  }

  return Object.entries(result.tiles)
    .filter(([, tile]) => tile.possible && tile.chance >= result.bestChance * TOP_PICK_SHARE)
    .sort(([, a], [, b]) => b.chance - a.chance)
    .slice(0, MAX_TOP_PICKS)
    .map(([value]) => value);
};

/**
 * Remove everything the helper added to the board.
 *
 * @param {HTMLElement} view The Snowball Showdown view.
 */
const clearBoard = (view) => {
  view.querySelectorAll('.snowballShowdownView-board-row-cell').forEach(clearCell);
};

/**
 * Remove what the helper added to a tile.
 *
 * @param {HTMLElement} cell The tile.
 */
const clearCell = (cell) => {
  cell.querySelector(':scope > .mh-ssh-tile')?.remove();
  cell.classList.remove('mh-ssh-best', 'mh-ssh-top', 'mh-ssh-sure', 'mh-ssh-none', 'mh-ssh-moved');
  const button = cell.querySelector('.snowballShowdownView-board-row-cell-button[title]');
  button?.removeAttribute('title');
  button?.removeAttribute('aria-label');
};

/**
 * Add a checkbox that saves a setting.
 *
 * @param {HTMLElement} appendTo  The element to add it to.
 * @param {string}      className The toggle's class.
 * @param {string}      label     The label.
 * @param {string}      setting   The setting it saves.
 * @param {Function}    onChange  Called with the new value.
 * @param {boolean}     fallback  The value before it's been saved.
 */
const makeToggle = (appendTo, className, label, setting, onChange, fallback = false) => {
  const toggle = makeElement('label', ['mh-ssh-toggle', className], '', appendTo);
  const checkbox = makeElement('input', 'mh-ssh-toggle-input', '', toggle);
  checkbox.type = 'checkbox';
  checkbox.checked = getSetting(setting, fallback);
  toggle.append(label);
  checkbox.addEventListener('change', () => {
    saveSetting(setting, checkbox.checked);
    onChange(checkbox.checked);
  });
};

/**
 * Add or update the helper bar above the board.
 *
 * @param {HTMLElement} view The Snowball Showdown view.
 *
 * @return {HTMLElement} The bar's summary element.
 */
const getBar = (view) => {
  let bar = view.querySelector('.mh-ssh-bar');
  if (!bar) {
    bar = makeElement('div', 'mh-ssh-bar');
    const summary = makeElement('div', 'mh-ssh-summary', '', bar);
    summary.setAttribute('role', 'status');

    const toggles = makeElement('div', 'mh-ssh-toggles', '', bar);
    makeToggle(toggles, 'mh-ssh-toggle-enabled', 'Show solver', enabledSetting, render, true);
    makeToggle(toggles, 'mh-ssh-toggle-show-all', 'Show all percentages', showAllSetting, (checked) => view.classList.toggle('mh-ssh-show-all', checked));

    const board = view.querySelector('.snowballShowdownView-board');
    if (board) {
      board.before(bar);
    } else {
      view.append(bar);
    }
  }

  return bar.querySelector('.mh-ssh-summary');
};

/**
 * Count the hits and misses so far.
 *
 * @param {Object} game The game data.
 *
 * @return {Object} The counts.
 */
const countThrows = (game) => {
  let hits = 0;
  let misses = 0;
  for (const row of game.board_rows || []) {
    for (const tile of row?.data || []) {
      if ('hit' === tile.status || 'complete' === tile.status) {
        hits++;
      } else if ('miss' === tile.status) {
        misses++;
      }
    }
  }

  return { hits, misses };
};

/**
 * Make a summary stat. The text can include a reward name from the game's response, so it's
 * set as text rather than markup.
 *
 * @param {string} text        The text.
 * @param {string} [className] An extra class.
 *
 * @return {HTMLElement} The stat.
 */
const makeStat = (text, className = '') => {
  const element = makeElement('span', ['mh-ssh-stat', className].filter(Boolean));
  element.textContent = text;
  return element;
};

/**
 * Get the board buttons that can still be thrown at, for the given tiles.
 *
 * @param {Array} values The tiles' indexes.
 *
 * @return {HTMLElement[]} The buttons.
 */
const getThrowButtons = (values) => {
  const tileLayer = document.querySelector('.snowballShowdownView .snowballShowdownView-layer.tiles');
  if (!tileLayer) {
    return [];
  }

  return values
    .map((value) => tileLayer.querySelector(`.snowballShowdownView-board-row-cell.available[data-index="${value}"] .snowballShowdownView-board-row-cell-button`))
    .filter(Boolean);
};

/**
 * Make the best-throw stat. Clicking it throws at the best tile, or a random one of them when
 * several tie; it's left unstyled on purpose.
 *
 * @param {string} text   The text.
 * @param {Object} result The solver result.
 *
 * @return {HTMLElement} The stat.
 */
const makeBestThrow = (text, result) => {
  const stat = makeStat(text, isRemotePending ? 'mh-ssh-stat-best mh-ssh-stat-refining' : 'mh-ssh-stat-best');
  stat.addEventListener('click', () => {
    if (isThrowPending || result.bestChance <= 0) {
      return;
    }

    const buttons = getThrowButtons(result.best);
    buttons[Math.floor(Math.random() * buttons.length)]?.click();
  });

  return stat;
};

/**
 * Fill in the helper bar's summary.
 *
 * @param {HTMLElement} summary The summary element.
 * @param {Object}      game    The game data.
 * @param {Object|null} result  The solver result, or null when there's nothing to solve.
 */
const renderSummary = (summary, game, result) => {
  const { hits, misses } = countThrows(game);

  const parts = [makeStat(`Hits ${hits}`), makeStat(`Misses ${misses}`)];

  if (result?.ok) {
    const ties = result.best.length > MAX_TOP_PICKS ? `, ${result.best.length} tiles tie` : '';
    parts.push(
      makeBestThrow(`${result.planned ? 'Planned' : 'Best'} throw ${result.approximate ? 'about ' : ''}${formatChance(result.throwChance ?? result.bestChance)}${ties}`, result)
    );
  } else if (result && 'unknown-shape' === result.reason) {
    parts.push(makeStat(`Can't work out chances: the solver doesn't know ${result.shape ? `the ${result.shape} shape` : 'one of the shapes'}`));
  } else if (result) {
    parts.push(makeStat("Can't work out chances for this board"));
  }

  summary.replaceChildren(...parts);
};

/**
 * Set a tile's chance label, fading the new one in when it changes.
 *
 * @param {HTMLElement} label  The label.
 * @param {string}      chance The chance, formatted.
 */
const setChance = (label, chance) => {
  if (label.textContent === chance) {
    return;
  }

  const isChange = '' !== label.textContent;
  label.textContent = chance;
  if (isChange) {
    // Restart the fade for a label that changes again before it's done.
    label.classList.remove('mh-ssh-changed');
    void label.offsetWidth;
    label.classList.add('mh-ssh-changed');
  }
};

/**
 * Show the chance of a hit on each tile. Overlays already on the board are updated rather than
 * replaced, so a new answer for the same board fades the tiles to their new colors.
 *
 * @param {HTMLElement} view      The Snowball Showdown view.
 * @param {Object}      result    The solver result.
 * @param {boolean}     pulseBest Whether to pulse the best tiles, because they've moved.
 */
const renderTiles = (view, result, pulseBest = false) => {
  const tileLayer = view.querySelector('.snowballShowdownView-layer.tiles');
  if (!tileLayer) {
    return;
  }

  const best = new Set(result.best.map(String));
  const topPicks = new Set(getTopPicks(result));
  const drawn = new Set();

  for (const [value, tile] of Object.entries(result.tiles)) {
    const cell = tileLayer.querySelector(`.snowballShowdownView-board-row-cell[data-index="${value}"]`);
    if (!cell) {
      continue;
    }

    drawn.add(cell);
    const isBest = best.has(value);
    const level = isBest ? LEVELS.length + 1 : getLevel(tile.possible ? tile.chance : 0, result.bestChance);

    let overlay = cell.querySelector(':scope > .mh-ssh-tile');
    if (!overlay) {
      overlay = makeElement('div', 'mh-ssh-tile', '', cell);
      makeElement('span', 'mh-ssh-chance', '', overlay);
    }

    overlay.className = `mh-ssh-tile mh-ssh-level-${level}`;
    setChance(overlay.querySelector('.mh-ssh-chance'), formatChance(tile.chance, tile.possible));

    cell.classList.toggle('mh-ssh-moved', isBest && pulseBest);
    cell.classList.toggle('mh-ssh-best', isBest);
    cell.classList.toggle('mh-ssh-top', topPicks.has(value));
    cell.classList.toggle('mh-ssh-sure', tile.possible && tile.chance >= SURE_HIT);
    cell.classList.toggle('mh-ssh-none', !tile.possible);

    const button = cell.querySelector('.snowballShowdownView-board-row-cell-button');
    if (button) {
      const description = describeTile(tile, result.approximate);
      button.setAttribute('title', description);
      button.setAttribute('aria-label', description);
    }
  }

  tileLayer.querySelectorAll('.snowballShowdownView-board-row-cell').forEach((cell) => {
    if (!drawn.has(cell)) {
      clearCell(cell);
    }
  });
};

/**
 * Update the board for the latest game data.
 */
const render = () => {
  const view = document.querySelector('.snowballShowdownView');
  if (!view || !lastGame) {
    return;
  }

  detectUserscript(view);
  const isEnabled = getSetting(enabledSetting, true);
  if (isEnabled) {
    clearUserscript(view);
  }

  view.classList.add('mh-ssh');
  view.classList.toggle('mh-ssh-enabled', isEnabled);
  view.classList.toggle('mh-ssh-show-all', getSetting(showAllSetting, false));

  // Dim the chances as soon as a snowball is thrown, until the result comes back.
  if (!view.dataset.mhSshListening) {
    view.dataset.mhSshListening = 'true';
    view.addEventListener('click', (event) => {
      if (event.target.closest('.snowballShowdownView-board-row-cell.available .snowballShowdownView-board-row-cell-button')) {
        isThrowPending = true;
        view.querySelector('.snowballShowdownView-board')?.classList.add('mh-ssh-pending');
      }
    });
  }

  const isPlaying = lastGame.is_active && !lastGame.is_complete;
  const remoteResult = 'remote' === remoteAnswer?.prefer ? toLocalResult(remoteAnswer, lastGame) : null;
  const needsLocalShapes = !remoteResult?.approximate && undefined === remoteResult?.placements;
  if (isPlaying && isEnabled && (!remoteResult || needsLocalShapes)) {
    localResult ??= solveLocal(lastGame);
  }

  const result = isPlaying && isEnabled ? shadeEmptyColumn(remoteResult || localResult, lastGame) : null;
  view.querySelector('.snowballShowdownView-board')?.classList.toggle('mh-ssh-pending', isThrowPending);
  const summary = getBar(view);
  const checkbox = view.querySelector('.mh-ssh-toggle-enabled input');
  if (checkbox) {
    checkbox.checked = isEnabled;
  }

  if (isEnabled) {
    renderSummary(summary, lastGame, result);
  } else {
    summary.replaceChildren();
  }

  drawOutlines(view, lastGame, result, localResult);

  // The best tiles pulse if a new answer for the same game moves them.
  if (result?.ok) {
    const best = result.best.join(',');
    renderTiles(view, result, lastDrawn.game === lastGame && lastDrawn.best !== best);
    lastDrawn = { game: lastGame, best };
  } else {
    clearBoard(view);
    lastDrawn = { game: null, best: '' };
  }

  if (isPlaying && isEnabled) {
    addOnboardingTip({
      step: 'snowball-showdown-solver-on',
      anchor: checkbox,
      title: 'Snowball Showdown solver',
      content: hasUserscript
        ? 'The solver takes over from the Snowball Showdown Helper userscript. Turn this off to go back to its markers after your next throw.'
        : 'Each tile is shaded by how likely it is to hide part of a shape, so you can see where to throw next.',
    });
  }
};

/**
 * Keep the latest game data, ask the api to solve the board, and redraw once the game has updated it.
 *
 * @param {Object} response The response from the Snowball Showdown request.
 * @param {Object} request  The request's form data.
 */
const onShowdownResponse = (response, request) => {
  if (!response?.snowball_showdown_game) {
    return;
  }

  lastGame = response.snowball_showdown_game;
  localResult = null;
  remoteAnswer = null;
  isThrowPending = false;
  isRemotePending = true;

  // Give the remote solver a moment so its answer can be the first one drawn. If it's slower
  // than that, the local answer shows and the remote one fades in over it, as long as the api
  // prefers it and no snowball's been thrown since.
  const game = lastGame;
  clearTimeout(localTimer);
  getRemoteSolve(game, request)
    .then((answer) => {
      if (answer && game === lastGame && !isThrowPending) {
        remoteAnswer = answer;
      }
    })
    .catch((error) => debuglog('snowball-showdown', 'Remote solve failed', error))
    .finally(() => {
      if (game === lastGame && !isThrowPending) {
        isRemotePending = false;
        clearTimeout(localTimer);
        // The game redraws the board after this request's callbacks run, so wait for it.
        setTimeout(render, 0);
      }
    });

  localTimer = setTimeout(() => {
    if (game === lastGame) {
      render();
    }
  }, REMOTE_WAIT);
};

/**
 * Show the chance of a hit on each Snowball Showdown tile.
 */
const snowballShowdownHelper = () => {
  addStyles(styles, 'location-hud-events-great-winter-hunt-snowball-showdown');
  // Opening the board answers with success 0, so take every response that has a game in it.
  onRequest('events/snowball_showdown.php', onShowdownResponse, true);
};

export { snowballShowdownHelper };
