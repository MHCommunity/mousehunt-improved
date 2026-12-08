import { deleteSetting } from '@utils';

export default {
  version: '0.108.0',
  update: async () => {
    // The Snowball Showdown solver used to start off and was hard to find, so turn it back on for everyone.
    deleteSetting('location-huds.snowball-showdown-solver');
  },
};
