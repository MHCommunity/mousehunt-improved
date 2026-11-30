import { addStyles, getSetting, makeElement, onRequest, saveSetting } from '@utils';

import { solveBoard } from './solver';

import styles from './styles.css';

const showAllSetting = 'location-huds.snowball-showdown-show-all';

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
 * @param {Object} tile The tile from the solver.
 *
 * @return {string} The description.
 */
const describeTile = (tile) => {
  if (!tile.possible) {
    return 'No hidden shape fits here';
  }

  const likely = tile.shapes
    .slice(0, 3)
    .map((shape) => `${shape.name} ${formatChance(shape.chance)}`)
    .join(', ');

  return `${formatChance(tile.chance)} chance of a hit${likely ? ` (${likely})` : ''}`;
};

/**
 * Remove everything the helper added to the board.
 *
 * @param {HTMLElement} view The Snowball Showdown view.
 */
const clearBoard = (view) => {
  view.querySelectorAll('.mh-ssh-tile').forEach((el) => el.remove());
  view.querySelectorAll('.mh-ssh-best, .mh-ssh-none').forEach((el) => el.classList.remove('mh-ssh-best', 'mh-ssh-none'));
  view.querySelectorAll('.snowballShowdownView-board-row-cell-button[title]').forEach((el) => {
    el.removeAttribute('title');
    el.removeAttribute('aria-label');
  });
  view.querySelector('.snowballShowdownView-board')?.classList.remove('mh-ssh-pending');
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
    makeElement('div', 'mh-ssh-summary', '', bar);

    const toggle = makeElement('label', 'mh-ssh-toggle', '', bar);
    const checkbox = makeElement('input', 'mh-ssh-toggle-input', '', toggle);
    checkbox.type = 'checkbox';
    checkbox.checked = getSetting(showAllSetting, false);
    toggle.append('Show all chances');
    checkbox.addEventListener('change', () => {
      saveSetting(showAllSetting, checkbox.checked);
      view.classList.toggle('mh-ssh-show-all', checkbox.checked);
    });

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
 * Fill in the helper bar's summary.
 *
 * @param {HTMLElement} summary The summary element.
 * @param {Object}      game    The game data.
 * @param {Object|null} result  The solver result, or null when there's nothing to solve.
 */
const renderSummary = (summary, game, result) => {
  const { hits, misses } = countThrows(game);

  const parts = [makeElement('span', 'mh-ssh-stat', `Hits ${hits}`), makeElement('span', 'mh-ssh-stat', `Misses ${misses}`)];

  if (result?.ok) {
    const best = makeElement('span', ['mh-ssh-stat', 'mh-ssh-stat-best'], `Best throw ${formatChance(result.bestChance)}`);
    parts.push(best);
  } else if (result && 'unknown-shape' === result.reason) {
    parts.push(makeElement('span', 'mh-ssh-stat', `Can't work out chances: ${result.shape || 'a shape'} is new`));
  } else if (result) {
    parts.push(makeElement('span', 'mh-ssh-stat', "Can't work out chances for this board"));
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
    cell.classList.toggle('mh-ssh-none', !tile.possible);

    const button = cell.querySelector('.snowballShowdownView-board-row-cell-button');
    if (button) {
      const description = describeTile(tile);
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

  view.classList.add('mh-ssh');
  view.classList.toggle('mh-ssh-show-all', getSetting(showAllSetting, false));

  // Dim the chances as soon as a snowball is thrown, until the result comes back.
  if (!view.dataset.mhSshListening) {
    view.dataset.mhSshListening = 'true';
    view.addEventListener('click', (event) => {
      if (event.target.closest('.snowballShowdownView-board-row-cell.available .snowballShowdownView-board-row-cell-button')) {
        view.querySelector('.snowballShowdownView-board')?.classList.add('mh-ssh-pending');
      }
    });
  }

  clearBoard(view);

  const isPlaying = lastGame.is_active && !lastGame.is_complete;
  const result = isPlaying ? solveBoard(lastGame) : null;

  renderSummary(getBar(view), lastGame, result);

  if (result?.ok) {
    renderTiles(view, result);
  }
};

/**
 * Keep the latest game data and redraw once the game has updated the board.
 *
 * @param {Object} response The response from the Snowball Showdown request.
 */
const onShowdownResponse = (response) => {
  if (!response?.snowball_showdown_game) {
    return;
  }

  lastGame = response.snowball_showdown_game;

  // The game redraws the board after this request's callbacks run, so wait for it.
  setTimeout(render, 0);
};

/**
 * Show the chance of a hit on each Snowball Showdown tile.
 */
const snowballShowdownHelper = () => {
  addStyles(styles, 'location-hud-events-great-winter-hunt-snowball-showdown');
  onRequest('events/snowball_showdown.php', onShowdownResponse);
};

export { snowballShowdownHelper };
