let wrapped = false;

/**
 * Whether a just-joined map should be starred.
 *
 * @param {string|number} mapId The joined map.
 *
 * @return {boolean} Whether to star it.
 */
const shouldStar = (mapId) => {
  const quest = user?.quests?.QuestRelicHunter;
  if (!quest || `${quest.default_map_id}` === `${mapId}`) {
    return false;
  }

  const joined = quest.maps?.find((map) => `${map.map_id}` === `${mapId}`);
  return !joined?.is_favourite;
};

/**
 * Star a map when it's joined, before the game switches to it.
 *
 * The game shows the starred map by default, so without this, joining a second
 * map can leave the dialog and sidebar on the old one. The star request finishes
 * before the game's join callback runs, so its showMap() sees the new default.
 *
 * @param {number} retries Number of times we've waited for the game's map utils.
 */
const wrapAcceptInvite = (retries = 0) => {
  if (wrapped) {
    return;
  }

  const util = hg?.utils?.TreasureMapUtil;
  if (!util?.acceptInvite || !util?.toggleFavouriteTask) {
    if (retries < 10) {
      setTimeout(() => wrapAcceptInvite(retries + 1), 500);
    }

    return;
  }

  wrapped = true;
  const originalAcceptInvite = util.acceptInvite;

  util.acceptInvite = function (mapId, successCallback, errorCallback) {
    const onSuccess = (data) => {
      const done = () => successCallback?.(data);

      if (!data?.success || !shouldStar(mapId)) {
        done();
        return;
      }

      util.toggleFavouriteTask(mapId, done, done);
    };

    return Reflect.apply(originalAcceptInvite, this, [mapId, onSuccess, errorCallback]);
  };
};

export default wrapAcceptInvite;
