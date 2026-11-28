let wrapped = false;

// The game's ajax helper calls neither callback on a network error, so don't let a failed
// star request hold up a join that already went through.
const STAR_TIMEOUT = 3000;

/**
 * Whether a just-joined map should be starred.
 *
 * @param {string|number} mapId      The joined map.
 * @param {Object}        [joinUser] The user from the join response, if it has one.
 *
 * @return {boolean} Whether to star it.
 */
const shouldStar = (mapId, joinUser) => {
  const quest = joinUser?.quests?.QuestRelicHunter || user?.quests?.QuestRelicHunter;
  if (!quest || `${quest.default_map_id}` === `${mapId}`) {
    return false;
  }

  const joined = quest.maps?.find((map) => `${map.map_id}` === `${mapId}`);
  return !joined?.is_favourite;
};

/**
 * Whether a request-invite response means the player is now on the map.
 *
 * The owner may have already sent an invite, in which case requesting one joins the map.
 *
 * @param {string|number} mapId The requested map.
 * @param {Object}        data  The request response.
 *
 * @return {boolean} Whether the request joined the map.
 */
const joinedByRequest = (mapId, data) => {
  const maps = data?.user?.quests?.QuestRelicHunter?.maps;
  return Array.isArray(maps) && maps.some((map) => `${map.map_id}` === `${mapId}`);
};

/**
 * Star the map, then run the game's callback.
 *
 * @param {Object}        util     The game's TreasureMapUtil.
 * @param {string|number} mapId    The joined map.
 * @param {Function}      callback The game's success callback, already bound to the response.
 */
const starThen = (util, mapId, callback) => {
  let called = false;
  const done = () => {
    if (called) {
      return;
    }

    called = true;
    clearTimeout(timeout);
    callback();
  };

  const timeout = setTimeout(done, STAR_TIMEOUT);
  util.toggleFavouriteTask(mapId, done, done);
};

/**
 * Wrap a join request so the joined map is starred before the game's success callback runs.
 *
 * @param {Object}   util     The game's TreasureMapUtil.
 * @param {string}   method   The request method to wrap.
 * @param {Function} isJoined Whether a successful response means the map was joined.
 */
const wrapJoin = (util, method, isJoined) => {
  const original = util[method];

  util[method] = function (mapId, successCallback, errorCallback) {
    const onSuccess = (data) => {
      const done = () => successCallback?.(data);

      if (!data?.success || !isJoined(mapId, data) || !shouldStar(mapId, data?.user)) {
        done();
        return;
      }

      starThen(util, mapId, done);
    };

    return Reflect.apply(original, this, [mapId, onSuccess, errorCallback]);
  };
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
  wrapJoin(util, 'acceptInvite', () => true);

  if (util.requestInvite) {
    wrapJoin(util, 'requestInvite', joinedByRequest);
  }
};

export default wrapAcceptInvite;
