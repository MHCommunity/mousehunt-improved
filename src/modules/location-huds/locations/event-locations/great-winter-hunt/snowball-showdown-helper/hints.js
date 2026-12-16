import { getShapeType, shapes } from './shapes';

// A runner-up must be this close to the best pick to earn a visible label.
const TOP_PICK_SHARE = 0.7;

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

// Keep the maximum for heatmap scaling. The suggested throw can have a
// different chance when looking ahead reduces the expected cost to finish.
const suggestedThrow = (answer, values) => {
  const choice = answer.recommendation;
  const tile = answer.tiles?.[choice?.tile];
  if (Number.isInteger(choice?.tile) && '.' === answer.state?.[choice.tile] && undefined !== values[choice.tile] && tile?.possible && tile.chance > 0) {
    return { best: [values[choice.tile]], throwChance: tile.chance, planned: ['rollout', 'expectimax'].includes(choice.method) };
  }

  return { best: (answer.best || []).map((index) => values[index]) };
};

// A placement represents one complete footprint, including its already-hit
// cells. Never assemble a shape from independent high-probability tiles.
const likelyShapes = (result, game, localResult) => {
  // An explicit empty list means the server ruled out showing any outlines.
  const placements = undefined === result?.placements ? localResult?.placements : result.placements;
  if (!result?.ok || result.approximate || !Array.isArray(placements)) {
    return [];
  }

  const tiles = game.board_rows.flatMap((row) => row.data);
  const remaining = new Set((game.rewards || []).filter((reward) => 'complete' !== reward.status).map(getShapeType));
  return placements.filter((p) => {
    if (!p || !remaining.has(p.type) || !shapes[p.type] || !Number.isFinite(p.chance) || p.chance < 0.8 || p.chance > 1 || !Array.isArray(p.cells)) {
      return false;
    }

    // Suppress local guesses when the weighted answer disagrees about a
    // remaining cell. Status and placement indexes are in row-major order.
    if (
      undefined === result.placements &&
      !p.cells.every((i) => {
        const tile = tiles[i];
        return 'hit' === tile?.status || result.tiles[tile?.value]?.shapes.some((shape) => shape.type === p.type && shape.chance >= 0.8);
      })
    ) {
      return false;
    }

    const statuses = p.cells.map((i) => Number.isInteger(i) && tiles[i] && (tiles[i].status || 'available'));
    return statuses.includes('hit') && statuses.includes('available') && statuses.every((s) => 'hit' === s || 'available' === s);
  });
};

// Trace exposed edges only. Inset each perimeter slightly so adjacent shapes
// are distinguishable and an edge along the board boundary stays visible.
const outlinePath = (cells, width) => {
  const occupied = new Set(cells);
  const path = [];
  for (const cell of cells) {
    const x = (cell % width) * 100;
    const y = Math.floor(cell / width) * 100;
    const left = 0 === x || !occupied.has(cell - 1);
    const right = cell % width === width - 1 || !occupied.has(cell + 1);
    const top = !occupied.has(cell - width);
    const bottom = !occupied.has(cell + width);
    const x1 = x + (left ? 6 : 0);
    const x2 = x + (right ? 94 : 100);
    const y1 = y + (top ? 6 : 0);
    const y2 = y + (bottom ? 94 : 100);
    if (top) {
      path.push(`M${x1} ${y + 6}H${x2}`);
    }
    if (bottom) {
      path.push(`M${x1} ${y + 94}H${x2}`);
    }
    if (left) {
      path.push(`M${x + 6} ${y1}V${y2}`);
    }
    if (right) {
      path.push(`M${x + 94} ${y1}V${y2}`);
    }
  }

  return path.join('');
};

const drawOutlines = (view, game, result, localResult) => {
  const previous = view.querySelector('.mh-ssh-outlines');
  const placements = likelyShapes(result, game, localResult);
  const layer = view.querySelector('.snowballShowdownView-layer.tiles');
  if (!placements.length || !layer) {
    previous?.remove();
    return;
  }

  const width = game.board_rows[0].data.length;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.classList.add('mh-ssh-outlines');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', `0 0 ${width * 100} ${game.board_rows.length * 100}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  for (const [i, placement] of placements.entries()) {
    const path = document.createElementNS(ns, 'path');
    const color = `mh-ssh-color-${i % 4}`;
    path.setAttribute('d', outlinePath(placement.cells, width));
    path.classList.add(color);
    svg.append(path, path.cloneNode());
  }

  // Leave the same outlines in place, so a redraw doesn't flash them.
  if (previous?.innerHTML === svg.innerHTML && previous.parentElement === layer) {
    return;
  }

  previous?.remove();
  layer.append(svg);
};

export { drawOutlines, formatChance, likelyShapes, outlinePath, suggestedThrow, TOP_PICK_SHARE };
