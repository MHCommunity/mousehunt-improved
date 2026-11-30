// Footprints of the shapes hidden on the Snowball Showdown board, one per orientation the game
// can place them in. Keys match the reward `type` and the tile `map_type` the game sends.
// `#` is a tile the shape covers, `.` is a tile it doesn't. Shape data adapted, with permission,
// from tsitu's Snowball Showdown Helper userscript, and checked against the game's shape images.
const shapes = {
  candle: {
    name: 'Chamberstick Candle',
    variants: {
      default: ['.#.', '.#.', '###'],
      tipped_left: ['..#', '###', '..#'],
      tipped_right: ['#..', '###', '#..'],
      upside_down: ['###', '.#.', '.#.'],
    },
  },
  candy_cane: {
    name: 'Candy Cane',
    variants: {
      default: ['##', '##', '#.', '#.'],
      left: ['##', '##', '.#', '.#'],
      side_up_right: ['..##', '####'],
      side_up_left: ['##..', '####'],
      side_down_right: ['####', '..##'],
      side_down_left: ['####', '##..'],
      down_right: ['#.', '#.', '##', '##'],
      down_left: ['.#', '.#', '##', '##'],
    },
  },
  cookie: {
    name: 'Crescent Cookie',
    variants: {
      default: ['##', '#.', '##'],
      down: ['###', '#.#'],
      left: ['##', '.#', '##'],
      up: ['#.#', '###'],
    },
  },
  large_gift: {
    name: 'Large Gift',
    variants: {
      default: ['##', '##', '##'],
      side: ['###', '###'],
    },
  },
  scarf: {
    name: 'Cozy Scarf',
    variants: {
      default: ['.##', '##.'],
      falling: ['#.', '##', '.#'],
      falling_flipped: ['.#', '##', '#.'],
      flipped: ['##.', '.##'],
    },
  },
  small_gift: {
    name: 'Small Gift',
    variants: {
      default: ['##', '##'],
    },
  },
  star: {
    name: 'Winter Star',
    variants: {
      default: ['.#.', '###', '.#.'],
    },
  },
  holiday_tree: {
    name: 'Holiday Tree',
    variants: {
      default: ['.#.', '###', '###'],
      right: ['##.', '###', '##.'],
      left: ['.##', '###', '.##'],
    },
  },
  wreath: {
    name: 'Festive Wreath',
    variants: {
      default: ['###', '#.#', '###'],
    },
  },
  yule_log: {
    name: 'Yule Log',
    variants: {
      default: ['#####'],
      standing: ['#', '#', '#', '#', '#'],
    },
  },
  magical_hat: {
    name: 'Magical Holiday Hat',
    variants: {
      default: ['.##.', '.##.', '####'],
      down: ['####', '.##.', '.##.'],
      left: ['..#', '###', '###', '..#'],
      right: ['#..', '###', '###', '#..'],
    },
  },
};

/**
 * Find a shape's type from a reward, by its type or, failing that, its name.
 *
 * @param {Object} reward A reward from the game's `rewards` list.
 *
 * @return {string|null} The shape type, or null if it isn't one we know.
 */
const getShapeType = (reward) => {
  if (reward?.type && shapes[reward.type]) {
    return reward.type;
  }

  const name = (reward?.name || '').toLowerCase();
  const match = Object.keys(shapes).find((type) => shapes[type].name.toLowerCase() === name);

  return match || null;
};

/**
 * Turn a footprint's rows into a list of [row, column] offsets.
 *
 * @param {string[]} rows The footprint rows.
 *
 * @return {number[][]} The covered offsets.
 */
const getOffsets = (rows) => {
  const offsets = [];
  rows.forEach((row, r) => {
    [...row].forEach((cell, c) => {
      if ('#' === cell) {
        offsets.push([r, c]);
      }
    });
  });

  return offsets;
};

export { getOffsets, getShapeType, shapes };
