import { addOnboardingTip, addStyles, debuglog, getSetting, makeElement, onRequest, saveSetting } from '@utils';

import { getRemoteSolve, toLocalResult } from './remote-solver';
import { solveBoard } from './solver';

import styles from './styles.css';

const enabledSetting = 'location-huds.snowball-showdown-solver';
const showAllSetting = 'location-huds.snowball-showdown-show-all';

// The most tiles that always show their chance, and how close to the best a runner-up has to be to show it.
const MAX_TOP_PICKS = 3;
const TOP_PICK_SHARE = 0.7;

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

// The remote solver's latest answer. It's only shown when the api prefers it and it's for the board as it is now.
let remoteAnswer = null;

// Whether a snowball's been thrown and the game hasn't replied yet. Redraws keep the chances dimmed until it does.
let isThrowPending = false;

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
 * Format a chance as a percentage.
 *
 * @param {number}  chance   The chance, from 0 to 1.
 * @param {boolean} possible Whether a shape could be on the tile at all.
 *
 * @return {string} The percentage.
 */
const formatChance = (chance, possible = true) => {
  if (!possible || chance <= 0) {
    return '0%';
  }

  if (chance < 0.01) {
    return '<1%';
  }

  if (chance > 0.99 && chance < 1) {
    return '>99%';
  }

  return `${Math.round(chance * 100)}%`;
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
  view.querySelectorAll('.mh-ssh-tile').forEach((el) => el.remove());
  view.querySelectorAll('.mh-ssh-best, .mh-ssh-top, .mh-ssh-none').forEach((el) => el.classList.remove('mh-ssh-best', 'mh-ssh-top', 'mh-ssh-none'));
  view.querySelectorAll('.snowballShowdownView-board-row-cell-button[title]').forEach((el) => {
    el.removeAttribute('title');
    el.removeAttribute('aria-label');
  });
  view.querySelector('.snowballShowdownView-board')?.classList.toggle('mh-ssh-pending', isThrowPending);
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
    parts.push(makeStat(`Best throw ${result.approximate ? 'about ' : ''}${formatChance(result.bestChance)}${ties}`, 'mh-ssh-stat-best'));
  } else if (result && 'unknown-shape' === result.reason) {
    parts.push(makeStat(`Can't work out chances: the solver doesn't know ${result.shape ? `the ${result.shape} shape` : 'one of the shapes'}`));
  } else if (result) {
    parts.push(makeStat("Can't work out chances for this board"));
  }

  summary.replaceChildren(...parts);
};

/**
 * Show the chance of a hit on each tile.
 *
 * @param {HTMLElement} view   The Snowball Showdown view.
 * @param {Object}      result The solver result.
 */
const renderTiles = (view, result) => {
  const tileLayer = view.querySelector('.snowballShowdownView-layer.tiles');
  if (!tileLayer) {
    return;
  }

  const best = new Set(result.best.map(String));
  const topPicks = new Set(getTopPicks(result));

  for (const [value, tile] of Object.entries(result.tiles)) {
    const cell = tileLayer.querySelector(`.snowballShowdownView-board-row-cell[data-index="${value}"]`);
    if (!cell) {
      continue;
    }

    const isBest = best.has(value);
    const level = isBest ? LEVELS.length + 1 : getLevel(tile.possible ? tile.chance : 0, result.bestChance);

    const overlay = makeElement('div', ['mh-ssh-tile', `mh-ssh-level-${level}`]);
    makeElement('span', 'mh-ssh-chance', formatChance(tile.chance, tile.possible), overlay);
    cell.append(overlay);

    cell.classList.toggle('mh-ssh-best', isBest);
    cell.classList.toggle('mh-ssh-top', topPicks.has(value));
    cell.classList.toggle('mh-ssh-none', !tile.possible);

    const button = cell.querySelector('.snowballShowdownView-board-row-cell-button');
    if (button) {
      const description = describeTile(tile, result.approximate);
      button.setAttribute('title', description);
      button.setAttribute('aria-label', description);
    }
  }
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

  clearBoard(view);

  const isPlaying = lastGame.is_active && !lastGame.is_complete;
  const remoteResult = 'remote' === remoteAnswer?.prefer ? toLocalResult(remoteAnswer, lastGame) : null;
  const result = isPlaying && isEnabled ? remoteResult || solveBoard(lastGame) : null;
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

  if (result?.ok) {
    renderTiles(view, result);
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
  remoteAnswer = null;
  isThrowPending = false;

  // The local solver's answer shows straight away. A remote one replaces it if the api prefers
  // it and nothing's been thrown since.
  const game = lastGame;
  getRemoteSolve(game, request)
    .then((answer) => {
      if (answer && game === lastGame) {
        remoteAnswer = answer;
        if ('remote' === answer.prefer) {
          render();
        }
      }
    })
    .catch((error) => debuglog('snowball-showdown', 'Remote solve failed', error));

  // The game redraws the board after this request's callbacks run, so wait for it.
  setTimeout(render, 0);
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
