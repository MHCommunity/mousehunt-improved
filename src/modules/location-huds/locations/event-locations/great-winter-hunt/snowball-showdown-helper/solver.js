// Tiles are tracked as bit masks, so the layout search can test for overlaps quickly.
/* eslint-disable no-bitwise */

import { getOffsets, getShapeType, shapes } from './shapes';

// Roughly how many layouts to look at for one board, shared between every way of covering the
// hits. Where a branch has more layouts than its share, it samples them instead of counting all.
const WORK_BUDGET = 400_000;

// The smallest share any one branch gets, as long as the total stays under MAX_TOTAL_WORK.
const MIN_BRANCH_BUDGET = 1500;

// A ceiling on the work for one board, whatever the number of branches.
const MAX_TOTAL_WORK = 1_200_000;

// A ceiling on the ways of covering the hits to visit one by one. Past it, random branches are
// sampled instead.
const BRANCH_LIMIT = 5000;

// How many random branches to sample when there are too many to visit.
const BRANCH_SAMPLES = 2000;

// Tile masks are three 32-bit words, which covers boards of up to 96 tiles.
const MAX_TILES = 96;

/**
 * Make a small seeded random number generator, so the same board always gives the same numbers.
 *
 * @param {number} seed The seed.
 *
 * @return {Function} A function that returns a number from 0 up to 1.
 */
const makeRandom = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d_2b_79_f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
};

/**
 * Hash a string into a 32-bit number.
 *
 * @param {string} text The text to hash.
 *
 * @return {number} The hash.
 */
const hashString = (text) => {
  let hash = 2_166_136_261;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16_777_619);
  }

  return hash >>> 0;
};

/**
 * Make an empty tile mask.
 *
 * @return {number[]} The mask.
 */
const emptyMask = () => [0, 0, 0];

/**
 * Add a tile to a mask.
 *
 * @param {number[]} mask  The mask to change.
 * @param {number}   index The tile index.
 */
const setBit = (mask, index) => {
  mask[index >> 5] |= 1 << (index & 31);
};

/**
 * Check whether two masks share a tile.
 *
 * @param {number[]} a The first mask.
 * @param {number[]} b The second mask.
 *
 * @return {boolean} Whether they overlap.
 */
const overlaps = (a, b) => 0 !== ((a[0] & b[0]) | (a[1] & b[1]) | (a[2] & b[2]));

/**
 * Combine two masks.
 *
 * @param {number[]} a The first mask.
 * @param {number[]} b The second mask.
 *
 * @return {number[]} The tiles in either.
 */
const union = (a, b) => [a[0] | b[0], a[1] | b[1], a[2] | b[2]];

/**
 * Remove one mask's tiles from another.
 *
 * @param {number[]} a The mask to remove from.
 * @param {number[]} b The tiles to remove.
 *
 * @return {number[]} The tiles in a but not b.
 */
const without = (a, b) => [a[0] & ~b[0], a[1] & ~b[1], a[2] & ~b[2]];

/**
 * Find the lowest tile in a mask.
 *
 * @param {number[]} mask The mask.
 *
 * @return {number} The tile index, or -1 when the mask is empty.
 */
const lowestBit = (mask) => {
  for (let word = 0; word < 3; word++) {
    if (mask[word]) {
      return word * 32 + 31 - Math.clz32(mask[word] & -mask[word]);
    }
  }

  return -1;
};

/**
 * Read the board out of the game's data.
 *
 * @param {Object} game The `snowball_showdown_game` object from the game.
 *
 * @return {Object|null} The board, or null if it can't be read.
 */
const readBoard = (game) => {
  const rows = (game?.board_rows || []).map((row) => row?.data || []);
  const height = rows.length;
  const width = Math.max(0, ...rows.map((row) => row.length));
  if (!height || !width || height * width > MAX_TILES) {
    return null;
  }

  const tiles = [];
  rows.forEach((row, r) => {
    row.forEach((tile, c) => {
      tiles[r * width + c] = {
        index: r * width + c,
        value: tile.value,
        status: tile.status || 'available',
      };
    });
  });

  return { height, width, tiles };
};

/**
 * List every place a shape could be, given the misses and finished shapes on the board.
 *
 * @param {string} type    The shape type.
 * @param {number} shapeId The shape's position in the list of shapes still hidden.
 * @param {Object} board   The board.
 *
 * @return {Object[]} The placements, each with its tiles and mask.
 */
const getPlacements = (type, shapeId, board) => {
  const placements = [];

  for (const rows of Object.values(shapes[type].variants)) {
    const offsets = getOffsets(rows);
    const shapeHeight = rows.length;
    const shapeWidth = Math.max(...rows.map((row) => row.length));

    for (let top = 0; top + shapeHeight <= board.height; top++) {
      for (let left = 0; left + shapeWidth <= board.width; left++) {
        const tiles = offsets.map(([r, c]) => (top + r) * board.width + left + c);
        const statuses = tiles.map((index) => board.tiles[index]?.status);

        // A miss or a finished shape means nothing hidden can be there.
        if (statuses.some((status) => !status || 'miss' === status || 'complete' === status)) {
          continue;
        }

        // A shape with every tile hit would already be finished.
        if (statuses.every((status) => 'hit' === status)) {
          continue;
        }

        const mask = emptyMask();
        tiles.forEach((index) => setBit(mask, index));
        placements.push({ shapeId, tiles, mask, hitCount: 0 });
      }
    }
  }

  return placements;
};

/**
 * Work out the chance of a hit on every tile of a Snowball Showdown board.
 *
 * Every layout of the hidden shapes that fits what's been thrown so far is treated as equally
 * likely: shapes don't overlap, misses and finished shapes are empty, every hit belongs to a
 * hidden shape, and no hidden shape is fully hit yet.
 *
 * @param {Object} game The `snowball_showdown_game` object from the game.
 *
 * @return {Object} The result. `ok` is false when the board can't be solved, with a `reason`.
 */
const solveBoard = (game) => {
  const board = readBoard(game);
  if (!board) {
    return { ok: false, reason: 'board' };
  }

  const remaining = [];
  for (const reward of game.rewards || []) {
    if ('complete' === reward.status) {
      continue;
    }

    const type = getShapeType(reward);
    if (!type) {
      return { ok: false, reason: 'unknown-shape', shape: reward.name || reward.type };
    }

    remaining.push(type);
  }

  const tileCount = board.height * board.width;
  const hitMask = emptyMask();
  for (const tile of board.tiles) {
    if (tile && 'hit' === tile.status) {
      setBit(hitMask, tile.index);
    }
  }

  const placements = remaining.map((type, shapeId) => getPlacements(type, shapeId, board));

  // For each shape, the placements that cover each tile, to branch on hits quickly.
  const byTile = placements.map((list) => {
    const lookup = Array.from({ length: tileCount }, () => []);
    list.forEach((placement) => placement.tiles.forEach((index) => lookup[index].push(placement)));
    return lookup;
  });

  // How many layouts put each shape on each tile.
  const coverage = remaining.map(() => new Float64Array(tileCount));
  let total = 0;
  let approximate = false;

  const random = makeRandom(hashString(board.tiles.map((tile) => tile?.status?.[0] || '-').join('') + remaining.join(',')));

  /**
   * Count the layouts of the shapes that don't cover a hit, and how often each placement is used.
   *
   * @param {number[]} free     The shapes left to place.
   * @param {number[]} occupied The tiles already taken.
   * @param {number}   budget   Roughly how many layouts this branch may look at.
   *
   * @return {Object} The number of layouts, the per-placement counts, and whether they were counted exactly.
   */
  const countFree = (free, occupied, budget) => {
    const candidates = free.map((shapeId) => placements[shapeId].filter((placement) => !overlaps(placement.mask, occupied)));
    const counts = candidates.map((list) => new Float64Array(list.length));

    if (!free.length) {
      return { count: 1, candidates, counts, exact: true };
    }

    if (candidates.some((list) => !list.length)) {
      return { count: 0, candidates, counts, exact: true };
    }

    const product = candidates.reduce((sum, list) => sum * list.length, 1);

    if (product <= budget) {
      const place = (level, taken) => {
        if (level === candidates.length) {
          return 1;
        }

        let sum = 0;
        const list = candidates[level];
        for (let i = 0; i < list.length; i++) {
          if (overlaps(list[i].mask, taken)) {
            continue;
          }

          const found = place(level + 1, union(taken, list[i].mask));
          if (found) {
            counts[level][i] += found;
            sum += found;
          }
        }

        return sum;
      };

      return { count: place(0, occupied), candidates, counts, exact: true };
    }

    // Too many to count, so try random layouts and scale up the ones that fit.
    approximate = true;
    const samples = Math.ceil(budget / candidates.length);
    let accepted = 0;
    const picks = Array.from({ length: candidates.length });
    for (let sample = 0; sample < samples; sample++) {
      let taken = occupied;
      let fits = true;
      for (let level = 0; level < candidates.length; level++) {
        const pick = Math.floor(random() * candidates[level].length);
        if (overlaps(candidates[level][pick].mask, taken)) {
          fits = false;
          break;
        }

        taken = union(taken, candidates[level][pick].mask);
        picks[level] = pick;
      }

      if (fits) {
        accepted++;
        picks.forEach((pick, level) => {
          counts[level][pick] += 1;
        });
      }
    }

    const scale = product / samples;
    counts.forEach((list) => list.forEach((value, i) => (list[i] = value * scale)));

    return { count: accepted * scale, candidates, counts, exact: false };
  };

  // Tiles some shape could still be on. A counted branch marks only the placements used in a
  // full layout. Sampling can miss a rare layout, so a sampled branch marks every placement that
  // could be part of one; a tile is only ruled out when nothing can reach it.
  const possible = new Uint8Array(tileCount);

  /**
   * Count the layouts in one branch and add them to the totals.
   *
   * @param {Object}   branch          The branch.
   * @param {number[]} branch.free     The shapes left to place anywhere open.
   * @param {number[]} branch.occupied The tiles the shapes over the hits take.
   * @param {Object[]} branch.placed   The placements over the hits.
   * @param {number}   budget          Roughly how many layouts this branch may look at.
   * @param {number}   weight          How much this branch stands for, when branches are sampled.
   */
  const addBranch = ({ free, occupied, placed }, budget, weight = 1) => {
    const { count, candidates, counts, exact } = countFree(free, occupied, budget);

    if (count || !exact) {
      placed.forEach((placement) => placement.tiles.forEach((index) => (possible[index] = 1)));
      candidates.forEach((list, level) =>
        list.forEach((placement, i) => {
          if (!exact || counts[level][i]) {
            placement.tiles.forEach((index) => (possible[index] = 1));
          }
        })
      );
    }

    if (!count) {
      return;
    }

    total += count * weight;
    // Every placement touching a hit is fixed in the branch, so its whole
    // footprint gets the branch count once, regardless of how many hits it covers.
    placed.forEach((placement) => {
      placement.hitCount += count * weight;
      placement.tiles.forEach((index) => (coverage[placement.shapeId][index] += count * weight));
    });
    candidates.forEach((list, level) => {
      list.forEach((placement, i) => {
        const used = counts[level][i];
        if (used) {
          placement.tiles.forEach((index) => (coverage[placement.shapeId][index] += used * weight));
        }
      });
    });
  };

  /**
   * List the ways a free shape can cover a hit without overlapping what's placed.
   *
   * @param {number[]} free     The shapes not placed yet.
   * @param {number[]} occupied The tiles taken by placed shapes.
   * @param {number}   hit      The hit to cover.
   *
   * @return {Object[]} The placements.
   */
  const getCovers = (free, occupied, hit) => free.flatMap((shapeId) => byTile[shapeId][hit].filter((placement) => !overlaps(placement.mask, occupied)));

  // First find every way to cover the hits with hidden shapes. Each is a branch, and the shapes
  // left over in a branch can go anywhere that's still open.
  const branches = [];
  let tooMany = false;

  /**
   * Place shapes over the hits one at a time, saving each full cover as a branch.
   *
   * @param {number[]} free      The shapes not placed yet.
   * @param {number[]} occupied  The tiles taken by placed shapes.
   * @param {number[]} uncovered The hits no placed shape covers yet.
   * @param {Object[]} placed    The placements chosen so far.
   */
  const coverHits = (free, occupied, uncovered, placed) => {
    if (tooMany) {
      return;
    }

    if (branches.length >= BRANCH_LIMIT) {
      tooMany = true;
      return;
    }

    const hit = lowestBit(uncovered);
    if (-1 === hit) {
      branches.push({ free, occupied, placed });
      return;
    }

    for (const placement of getCovers(free, occupied, hit)) {
      coverHits(
        free.filter((id) => id !== placement.shapeId),
        union(occupied, placement.mask),
        without(uncovered, placement.mask),
        [...placed, placement]
      );
    }
  };

  const allShapes = remaining.map((_, shapeId) => shapeId);
  coverHits(allShapes, emptyMask(), hitMask, []);

  if (tooMany) {
    // Too many branches to visit them all, and the first ones found all start the same way, so
    // they'd skew the chances. Instead walk random paths through the branches, weighting each
    // branch reached by how unlikely the path to it was, which averages out to the full count.
    approximate = true;
    const budget = Math.max(1, Math.floor((MAX_TOTAL_WORK - WORK_BUDGET) / BRANCH_SAMPLES));

    for (let sample = 0; sample < BRANCH_SAMPLES; sample++) {
      let free = allShapes;
      let occupied = emptyMask();
      let uncovered = hitMask;
      const placed = [];
      let weight = 1;

      for (let hit = lowestBit(uncovered); -1 !== hit; hit = lowestBit(uncovered)) {
        const covers = getCovers(free, occupied, hit);
        if (!covers.length) {
          weight = 0;
          break;
        }

        const placement = covers[Math.floor(random() * covers.length)];
        weight *= covers.length;
        free = free.filter((id) => id !== placement.shapeId);
        occupied = union(occupied, placement.mask);
        uncovered = without(uncovered, placement.mask);
        placed.push(placement);
      }

      if (weight) {
        addBranch({ free, occupied, placed }, budget, weight);
      }
    }

    // Placements the sampled paths didn't reach could still hold a shape.
    placements.forEach((list) => list.forEach((placement) => placement.tiles.forEach((index) => (possible[index] = 1))));
  } else {
    // Then count the layouts in each branch, sharing the work budget between them.
    const branchCount = Math.max(1, branches.length);
    const budget = Math.max(Math.floor(WORK_BUDGET / branchCount), Math.min(MIN_BRANCH_BUDGET, Math.floor(MAX_TOTAL_WORK / branchCount)), 1);
    branches.forEach((branch) => addBranch(branch, budget));
  }

  if (!total) {
    return { ok: false, reason: 'no-layout' };
  }

  const tiles = {};
  let bestChance = 0;
  for (const tile of board.tiles) {
    if (!tile || 'available' !== tile.status) {
      continue;
    }

    const byShape = remaining
      .map((type, shapeId) => ({ type, name: shapes[type].name, chance: coverage[shapeId][tile.index] / total }))
      .filter((entry) => entry.chance > 0)
      .toSorted((a, b) => b.chance - a.chance);

    // Shapes can't overlap, so the chance of any shape is the sum of each.
    const chance = Math.min(
      1,
      byShape.reduce((sum, entry) => sum + entry.chance, 0)
    );

    tiles[tile.value] = { chance, possible: 1 === possible[tile.index], shapes: byShape };
    bestChance = Math.max(bestChance, chance);
  }

  // Treat tiles within half a percent of the top as tied, so sampling noise doesn't pick one.
  const best = Object.keys(tiles)
    .filter((value) => bestChance > 0 && tiles[value].chance >= bestChance - 0.005)
    .map(Number);

  return {
    ok: true,
    tiles,
    best,
    bestChance,
    approximate,
    // Positions stay in row-major order even if the game's tile values differ.
    placements: approximate
      ? []
      : placements.flatMap((list, i) => list.filter((p) => p.hitCount > 0).map((p) => ({ type: remaining[i], cells: p.tiles, chance: p.hitCount / total }))),
    remaining: remaining.map((type) => shapes[type].name),
    // How many layouts fit the board, which the api's layout-aware solver weighs known layouts against.
    total,
  };
};

export { solveBoard };
