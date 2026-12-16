import { describe, expect, test } from 'bun:test'; // eslint-disable-line import/no-unresolved
import {
  describeLead,
  likelyShapes,
  outlinePath,
  suggestedThrow,
} from '../../src/modules/location-huds/locations/event-locations/great-winter-hunt/snowball-showdown-helper/hints.js';

const edges = (cells) => outlinePath(cells, 3).split('M').length - 1;

const pair = {
  ok: true,
  best: [51],
  tiles: { 51: { possible: true, chance: 0.54 }, 33: { possible: true, chance: 0.46 } },
};

describe('Snowball Showdown hints', () => {
  test('compares the stronger pick to the alternative, with or without a remote comparison', () => {
    const lead = { detail: '54% vs 46%', advantage: '17% more likely to hit' };
    expect(describeLead(pair)).toEqual(lead);
    expect(describeLead({ ...pair, comparison: { pick: 51, runner: 33 } })).toEqual(lead);
    expect(describeLead({ ...pair, approximate: true }).detail).toStartWith('About ');
  });

  test('avoids relative claims on ties, lone picks or distant alternatives', () => {
    expect(describeLead({ ...pair, best: [51, 33] })).toBeNull();
    expect(describeLead({ ...pair, tiles: { 51: pair.tiles[51] } })).toBeNull();
    expect(describeLead({ ...pair, tiles: { ...pair.tiles, 33: { possible: true, chance: 0.04 } } })).toBeNull();
  });

  test('uses position rather than tile value and hides uncertain, stale and completed shapes', () => {
    const game = { rewards: [{ type: 'small_gift' }], board_rows: [{ data: [{ value: 35, status: 'hit' }, { value: 38 }] }, { data: [{ value: 40 }, { value: 51 }] }] };
    const gift = { type: 'small_gift', cells: [0, 1, 2, 3], chance: 0.8 };
    const answer = { ok: true, placements: [gift] };
    expect(likelyShapes(answer, game)).toEqual([gift]);
    expect(likelyShapes({ ...answer, approximate: true }, game)).toEqual([]);
    expect(likelyShapes({ ...answer, placements: [{ ...gift, chance: 0.7999 }] }, game)).toEqual([]);
    expect(likelyShapes({ ok: true }, game)).toEqual([]);
    game.board_rows[0].data[1].status = 'miss';
    expect(likelyShapes(answer, game)).toEqual([]);
    game.board_rows[0].data[1].status = 'available';
    game.rewards[0].status = 'complete';
    expect(likelyShapes(answer, game)).toEqual([]);
  });

  test('omits internal edges, preserves holes and never joins cells across row breaks', () => {
    expect(edges([0, 1, 3, 4])).toBe(8);
    expect(edges([0, 1, 2, 3, 5, 6, 7, 8])).toBe(16);
    expect(edges([2, 3])).toBe(8);
  });
});

test('keeps a local outline on older answers only when the remote tiles support it', () => {
  const game = { rewards: [{ type: 'small_gift' }], board_rows: [{ data: [{ value: 35, status: 'hit' }, { value: 38 }] }, { data: [{ value: 40 }, { value: 51 }] }] };
  const gift = { type: 'small_gift', cells: [0, 1, 2, 3], chance: 0.95 };
  const local = { ok: true, placements: [gift] };
  const tile = { shapes: [{ type: 'small_gift', chance: 0.9 }] };
  const remote = { ok: true, tiles: { 38: tile, 40: tile, 51: tile } };
  expect(likelyShapes(remote, game, local)).toEqual([gift]);
  expect(likelyShapes({ ...remote, placements: [] }, game, local)).toEqual([]);
  expect(likelyShapes({ ...remote, approximate: true }, game, local)).toEqual([]);
  expect(likelyShapes(null, game, local)).toEqual([]);
  remote.tiles[51] = { shapes: [{ type: 'small_gift', chance: 0.3 }] };
  expect(likelyShapes(remote, game, local)).toEqual([]);
});

test('follows a lower-chance planner pick by game value and explains why', () => {
  const answer = { state: '..', tiles: [pair.tiles[51], pair.tiles[33]], best: [0], recommendation: { tile: 1, method: 'rollout' } };
  const picked = suggestedThrow(answer, [51, 33]);
  expect(picked).toEqual({ best: [33], throwChance: 0.46, planned: true });
  expect(describeLead({ ...pair, ...picked })).toEqual({ detail: '46% vs 54%', advantage: 'Should clear the board in fewer throws' });
  expect(suggestedThrow({ ...answer, state: '.m' }, [51, 33])).toEqual({ best: [51] });
  expect(suggestedThrow({ ...answer, recommendation: undefined }, [51, 33])).toEqual({ best: [51] });
});
