import { cacheGet, cacheGetNoExpiration, cacheSet, cacheSetNoExpiration, getData, getHeaders } from './data';
import { dbDelete, dbGetAllKeys } from './db';
import { doRequest } from './utils';
import { doEvent } from './event-registry';
import { getCurrentLocation } from './location-current';
import { getGlobal } from './global';
import { getSetting } from './settings';
import { makeElement } from './elements';
import { snapGuaranteedDrop } from './shared/loot';

/**
 * Helper function to get the mapper object from the global object.
 *
 * @param {string} key Key to get.
 *
 * @return {Object} Mapper object.
 */
const mapper = (key = false) => {
  if (key) {
    const mapperData = getGlobal('mapper');
    if (!mapperData || !mapperData[key]) {
      return false;
    }

    return mapperData[key];
  }

  return getGlobal('mapper');
};

/**
 * Helper function to get the map data from the global object.
 *
 * @return {Object} Map data.
 */
const mapData = () => {
  const m = mapper();
  if (!m) {
    return {};
  }

  return m.mapData;
};

/**
 * Helper function to get the map model from the global object.
 *
 * @return {Object} Map model.
 */
const mapModel = () => {
  const m = mapper();
  if (!m) {
    return {};
  }

  return m.mapModel;
};

/**
 * Get the cached map data for the given map ID.
 *
 * @param {string|boolean} mapId  Map ID to get the data for, or false to get the last map.
 * @param {boolean}        strict Whether to only get the data from the cache, not the last map.
 *
 * @return {Object|boolean} Map data or false if not found.
 */
const getMapData = async (mapId = false, strict = false) => {
  if (mapId !== false) {
    const sessionMap = await cacheGet(`map-${mapId}`);
    if (sessionMap) {
      return sessionMap;
    }
  }

  if (strict) {
    return false;
  }

  const localStorageMap = await cacheGet('map-last');
  if (localStorageMap) {
    return localStorageMap;
  }

  return false;
};

/**
 * Set the map data for the given map ID.
 *
 * @param {string} mapId      Map ID to set the data for.
 * @param {Object} theMapData Map data to set.
 */
const setMapData = async (mapId, theMapData) => {
  await cacheSet(`map-${mapId}`, theMapData);
  await cacheSet('map-last', theMapData);

  if (getSetting('better-maps.catch-dates', true)) {
    // default to true even though the setting is false by default, so that enabling it will toggle the display, we still want to cache the data.
    await setExtraMapData(mapId, theMapData);
  }
};

const setExtraMapData = async (mapId, theMapData) => {
  const catchDates = (await cacheGetNoExpiration(`map-catches-${mapId}`)) || {};

  let hasNewCatches = false;
  const goalTypes = theMapData.is_scavenger_hunt ? 'item' : 'mouse';
  theMapData.hunters.forEach((hunter) => {
    if (hunter.completed_goal_ids && hunter.completed_goal_ids[goalTypes]) {
      hunter.completed_goal_ids[goalTypes].forEach((goalId) => {
        if (!catchDates[goalId]) {
          catchDates[goalId] = new Date().toISOString();
          hasNewCatches = true;
        }
      });
    }
  });

  if (hasNewCatches) {
    await Promise.all([cacheSetNoExpiration(`map-catches-${mapId}`, catchDates), cacheSetNoExpiration(`map-catches-last-update-${mapId}`, Date.now())]);
  }

  const start = await cacheGetNoExpiration(`map-start-${mapId}`);
  if (!start) {
    await cacheSetNoExpiration(`map-start-${mapId}`, Date.now());
  }
};

/**
 * Remove the catch dates and start time saved for maps that haven't changed in a
 * day, other than the current map. Runs at most once a day. Expired map data is
 * cleared by pruneStorage.
 */
const pruneMapCaches = async () => {
  const dayInMs = 24 * 60 * 60 * 1000;
  const now = Date.now();

  const lastPruned = await cacheGetNoExpiration('map-caches-last-pruned', 0);
  if (now - lastPruned < dayInMs) {
    return;
  }

  await cacheSetNoExpiration('map-caches-last-pruned', now);

  const currentMapId = `${user?.quests?.QuestRelicHunter?.default_map_id || ''}`;
  const keys = await dbGetAllKeys('cache');

  const extraDataMapIds = new Set();
  for (const key of keys) {
    const extraMatch = 'string' === typeof key && key.match(/^map-(?:start|catches-last-update|catches)-(.+)$/);
    if (extraMatch) {
      extraDataMapIds.add(extraMatch[1]);
    }
  }

  for (const mapId of extraDataMapIds) {
    if (mapId === currentMapId) {
      continue;
    }

    const [start, lastUpdate] = await Promise.all([cacheGetNoExpiration(`map-start-${mapId}`, 0), cacheGetNoExpiration(`map-catches-last-update-${mapId}`, 0)]);
    if (now - Math.max(Number(start) || 0, Number(lastUpdate) || 0) < dayInMs) {
      continue;
    }

    await Promise.all([dbDelete('cache', `map-start-${mapId}`), dbDelete('cache', `map-catches-${mapId}`), dbDelete('cache', `map-catches-last-update-${mapId}`)]);
  }
};

/**
 * The user ID of the captain of the last completed map, from the cache.
 *
 * @return {string} Last maptain.
 */
const getLastMaptain = async () => {
  return (await cacheGetNoExpiration('map-last-maptain')) || '';
};

/**
 * Save the captain of the last completed map.
 *
 * @param {string} id ID to set as the last maptain.
 */
const setLastMaptain = (id) => {
  cacheSetNoExpiration('map-last-maptain', id);
};

// Completed maps whose maptain was recorded from a map response this session.
const maptainRecordedMapIds = new Set();

/**
 * Remember the maptain of a completed map from fresh map data.
 *
 * @param {Object} theMapData Map data, e.g. the treasure_map from a treasuremap_v2 response.
 */
const cacheMaptainFromMapData = async (theMapData) => {
  if (!theMapData?.map_id || (!theMapData.is_complete && !theMapData.can_claim_reward)) {
    return;
  }

  const maptain = theMapData.hunters?.find((hunter) => hunter.captain);
  if (!maptain?.user_id) {
    return;
  }

  maptainRecordedMapIds.add(`${theMapData.map_id}`);
  setLastMaptain(maptain.user_id);
  await cacheSetNoExpiration('map-last-maptain-map-id', theMapData.map_id);
};

/**
 * Record the maptain of the one completed map in the user object, if there's exactly one.
 */
const cacheFinishedMap = async () => {
  // The user object can be stale and can list more than one completed map. When it's
  // ambiguous, don't guess -- the treasuremap_v2 listener records the map actually viewed.
  const completedMaps = user?.quests?.QuestRelicHunter?.maps?.filter((map) => map.is_complete) || [];
  if (completedMaps.length !== 1) {
    return;
  }

  // A map already recorded from a response can't be newer than what's saved, so a stale
  // user object listing it must not overwrite a maptain recorded since.
  const completedMap = completedMaps[0];
  if (!completedMap?.map_id || maptainRecordedMapIds.has(`${completedMap.map_id}`)) {
    return;
  }

  const savedForMap = await cacheGetNoExpiration('map-last-maptain-map-id');
  if (`${savedForMap}` === `${completedMap.map_id}`) {
    return;
  }

  // Only trust the cache entry for this exact map -- the non-strict fallback returns
  // whichever map was viewed last, which can have a different captain.
  let data = await getMapData(completedMap.map_id, true);

  if (!data?.hunters?.length) {
    // Better Maps caches map data as it's fetched, but when it's disabled (or hasn't seen
    // this map yet) nothing is cached, so fetch the map directly.
    const response = await doRequest('managers/ajax/users/treasuremap_v2.php', {
      action: 'map_info',
      map_id: completedMap.map_id,
    });

    if (response?.treasure_map?.hunters) {
      data = response.treasure_map;
      await setMapData(data.map_id, data);
    }
  }

  if (`${data?.map_id}` !== `${completedMap.map_id}`) {
    return;
  }

  await cacheMaptainFromMapData({ ...data, is_complete: true });
};

/**
 * Show the travel confirmation dialog.
 *
 * @param {Object} environment Environment to travel to.
 * @param {Object} theMapModel Map model.
 */
const showTravelConfirmation = (environment, theMapModel) => {
  if (!environment?.id || !environment?.type) {
    return;
  }

  const environmentData = theMapModel.getEnvironmentById(environment.id);
  if (!environmentData) {
    return;
  }

  // Same check as the game's own map travel links.
  if (!environmentData.can_travel) {
    const dialog = new hg.views.TreasureMapDialogView();
    if (`${environmentData.id}` === `${user.environment_id}`) {
      dialog.setTitle("You're already in this location.");
    } else {
      dialog.setTitle(`Sorry, you can't currently travel to ${environmentData.name}.`);
      dialog.setDescription(environmentData.error);
    }

    dialog.setCssClass('acknowledge');
    dialog.setContinueAction('OK');
    hg.controllers.TreasureMapController.showDialog(dialog);
    return;
  }

  const environmentGoals = theMapModel.getGoalsByEnvironment(environment.id);
  const noun = environmentData.num_missing_goals === 1 ? 'mouse' : 'mice';

  showTravelConfirmationForMice({
    title: `Travel to ${environmentData.name}?`,
    description: `This area has ${environmentData.num_missing_goals} missing ${noun}.`,
    environment: environment.type,
    templateData: {
      environment: environmentData,
      goals: environmentGoals,
    },
  });
};

/**
 * Show the travel confirmation dialog for mice.
 *
 * @param {Object} options              Options for the dialog.
 * @param {string} options.title        Title for the dialog.
 * @param {string} options.description  Description for the dialog.
 * @param {Object} options.environment  Environment to travel to.
 * @param {Object} options.templateData Template data for the dialog.
 */
const showTravelConfirmationForMice = ({ title, description, environment, templateData }) => {
  const dialog = new hg.views.TreasureMapDialogView();
  dialog.setTitle(title);
  dialog.setDescription(description);

  dialog.setContent(hg.utils.TemplateUtil.renderFromFile('TreasureMapDialogView', 'travel', templateData));
  dialog.setCssClass('confirm');
  dialog.setContinueAction('Travel', () => {
    app.pages.TravelPage.travel(environment || templateData.environment.id);
    setTimeout(() => jsDialog().hide(), 250);
  });

  hg.controllers.TreasureMapController.showDialog(dialog);
};

/**
 * Show the travel confirmation dialog, but just for the environment.
 *
 * @param {Object} environment Environment to travel to.
 */
const showTravelConfirmationNoDetails = async (environment) => {
  const templateData = {
    environment: {
      name: environment.name || environment.id || '',
      id: environment.id,
      type: environment.id,
      thumb: environment.image || environment.thumb,
      header: environment.header || environment.headerImage || environment.thumb,
      goals: environment.goals || [],
      num_completed_goals: 0,
      num_total_goals: 0,
      hunters: [],
      is_current_environment: getCurrentLocation() === environment.id,
      can_travel: true,
      num_missing_goals: 0,
    },
    goals: [],
  };

  showTravelConfirmationForMice({
    title: environment?.name ? `Travel to ${environment.name}?` : 'Travel to Environment',
    description: '',
    environment: environment.type,
    templateData,
  });
};

/**
 * Add the MHCT data to the given element.
 *
 * @param {Object} mouse    Mouse to get the data for.
 * @param {Object} appendTo Element to append the data to.
 * @param {string} type     Type of data to get, either 'mouse' or 'item'.
 */
const addMHCTData = async (mouse, appendTo, type = 'mouse') => {
  const existingMhct = appendTo.querySelector(`#mhct-${mouse.unique_id}-${type}`);
  if (existingMhct) {
    return;
  }

  // Prefer the type slug over the numeric ID so the API can cache the response.
  const mhctJson = await getArForMouse(mouse.type ?? mouse.unique_id, type);

  const mhctDiv = makeElement('div', 'mhct-data');
  mhctDiv.id = `mhct-${mouse.unique_id}-${type}`;

  const header = makeElement('div', 'mhct-title');
  makeElement('span', 'mhct-title-text', 'item' === type ? 'Drop Rates' : 'Attraction Rates', header);
  const mhctLink = makeElement('a', 'mhct-link', 'View on MHCT →');
  mhctLink.target = '_blank';

  if (!mouse.name) {
    const nameEl = document.querySelector('.treasureMapView-highlight-name');
    mouse.name = nameEl ? nameEl.innerText : mouse.unique_id;
  }

  mhctLink.href = `https://api.mouse.rip/mhct-redirect${'item' === type ? '-item' : ''}/${mouse.unique_id}`;

  header.append(mhctLink);
  mhctDiv.append(header);

  if (!mhctJson || mhctJson.length === 0 || mhctJson.error) {
    const mhctRow = makeElement('div', 'mhct-row');
    makeElement('div', 'mhct-no-data', 'No data available', mhctRow);
    mhctDiv.append(mhctRow);
    appendTo.append(mhctDiv);

    return;
  }

  const environments = await getData('environments');
  const environmentsEvent = await getData('environments-events');

  /**
   * Make a row for one location, bait and rate.
   *
   * @param {Object} mhct The MHCT row.
   *
   * @return {HTMLElement} The row.
   */
  const makeMhctRow = (mhct) => {
    const mhctRow = makeElement('div', 'mhct-row');
    const location = makeElement('div', 'mhct-location');

    // The api's names are added as text, never as markup.
    const locationEl = makeElement('span', 'mhct-location-text');
    locationEl.textContent = mhct.location;
    location.append(locationEl);

    if (mhct.stage) {
      makeElement('span', 'mhct-stage', '', location).textContent = mhct.stage;
    }

    let environment = environments.find((env) => {
      return env.name === mhct.location.replace('Cursed City', 'Lost City').replace('Twisted Garden', 'Living Garden').replace('Sand Crypts', 'Sand Dunes');
    });

    if (!environment) {
      environment = environmentsEvent.find((env) => {
        return env.name === mhct.location;
      });
    }

    if (!environment) {
      mhctRow.classList.add('mhct-row-no-env');
    }

    mhctRow.append(location);

    makeElement('div', 'mhct-bait', '', mhctRow).textContent = mhct.cheese;

    const mhctRate = (Math.round(('item' === type ? mhct.drop_pct : mhct.rate / 100) * 100) / 100).toFixed(1);
    makeElement('div', 'mhct-rate', `${mhctRate}%`, mhctRow);

    if (environment && environment.id === getCurrentLocation() && app?.pages?.CampPage?.showTrapSelector) {
      locationEl.setAttribute('title', 'Click to open the trap selector to change bait');

      mhctRow.addEventListener('click', () => {
        app.pages.CampPage.showTrapSelector('bait');
        jsDialog().hide();
      });
    } else {
      const travelEnvironment = mapper('mapData').environments.find((env) => {
        return environment?.id && env.type === environment.id;
      });

      mhctRow.setAttribute('title', environment?.name ? `Travel to ${environment.name}` : 'Travel to Environment');
      mhctRow.setAttribute('data-environment', travelEnvironment?.id || environment?.id);
      mhctRow.addEventListener('click', () => {
        if (travelEnvironment) {
          // If the environment is the current location, then just close the dialog.
          if (travelEnvironment.id === getCurrentLocation()) {
            jsDialog().hide();
            return;
          }

          showTravelConfirmation(travelEnvironment, mapModel());
        } else {
          showTravelConfirmationNoDetails(environment);
        }
      });
    }

    return mhctRow;
  };

  const amountOfLocationsToShow = 5;
  mhctJson.slice(0, amountOfLocationsToShow).forEach((mhct) => mhctDiv.append(makeMhctRow(mhct)));

  const remaining = mhctJson.slice(amountOfLocationsToShow);
  if (remaining.length) {
    const showMore = makeElement('div', ['mhct-row', 'mhct-show-more'], `Show ${remaining.length} more`);
    showMore.addEventListener('click', (event) => {
      event.stopPropagation();
      remaining.forEach((mhct) => showMore.before(makeMhctRow(mhct)));
      showMore.remove();
    });

    mhctDiv.append(showMore);
  }

  appendTo.append(mhctDiv);
};

/**
 * Get the attraction rate element for the given mouse or item.
 *
 * @param {string} id   ID to get the attraction rate for, either mouse or item ID.
 * @param {string} type Type of attraction rate to get, either 'mouse' or 'item'.
 *
 * @return {HTMLElement} Attraction rate element.
 */
const getArEl = async (id, type = 'mouse') => {
  let ar = await getArText(id, type);
  let arType = 'location';
  if (!ar) {
    ar = await getHighestArText(id, type);
    if (!ar || ar.length === 0) {
      return makeElement('div', ['mh-ui-ar', 'mh-ui-no-ar'], '?');
    }

    arType = 'highest';
  }

  return makeArEl(ar, arType, type);
};

/**
 * Get the attraction rate element for a mouse or item at one location, falling back to its
 * usual rate when there's none on record there.
 *
 * @param {string} id       ID to get the attraction rate for, either mouse or item ID.
 * @param {string} type     Type of attraction rate to get, either 'mouse' or 'item'.
 * @param {Object} location The location, from getLocationsForMouse, with its best rate.
 *
 * @return {Promise<HTMLElement>} Attraction rate element.
 */
const getArElForLocation = async (id, type, location) => {
  return location?.rate ? makeArEl((location.rate / 100).toFixed(2), 'location', type) : getArEl(id, type);
};

/**
 * Make the attraction rate element.
 *
 * @param {string} ar     The rate, as a percentage like `12.50`.
 * @param {string} arType Where the rate is from, `location` or `highest`.
 * @param {string} type   Type of attraction rate, either 'mouse' or 'item'.
 *
 * @return {HTMLElement} Attraction rate element.
 */
const makeArEl = (ar, arType, type) => {
  let arDifficulty = 'easy';
  if (ar >= 99) {
    arDifficulty = 'guaranteed';
  } else if (ar >= 59) {
    arDifficulty = 'super-easy';
  } else if (ar >= 49) {
    arDifficulty = 'easy';
  } else if (ar >= 39) {
    arDifficulty = 'medium';
  } else if (ar >= 27) {
    arDifficulty = 'hard';
  } else if (ar >= 14) {
    arDifficulty = 'kinda-hard';
  } else if (ar >= 5) {
    arDifficulty = 'super-hard';
  } else if (ar >= 2) {
    arDifficulty = 'extreme';
  } else {
    arDifficulty = 'impossible';
  }

  if (ar.toString().slice(-3) === '.00') {
    ar = ar.toString().slice(0, -3);
  }

  const arEl = makeElement('div', ['mh-ui-ar', `mh-ui-ar-${arType}`, `mh-ui-ar-${arDifficulty}`], `${ar}%`);

  arEl.title = type === 'mouse' ? `Attraction rate: ${ar}%` : `Drop rate: ${ar}%`;
  arEl.setAttribute('data-ar', ar);

  return arEl;
};

/**
 * Get the highest attraction rate text for the given mouse or item.
 *
 * @param {string} id   ID to get the attraction rate for, either mouse or item ID.
 * @param {string} type Type of attraction rate to get, either 'mouse' or 'item'.
 *
 * @return {string|boolean} Attraction rate text or false if not found.
 */
const getHighestArText = async (id, type = 'mouse') => {
  const highest = await getHighestArForMouse(id, type);
  return highest ?? false;
};

const inflightArRequests = new Map();

/**
 * Fetch JSON from the api, retrying once.
 *
 * @param {string} path The api path.
 *
 * @return {Promise<any>} The response, or null when it failed.
 */
const fetchApiJson = async (path) => {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(`https://api.mouse.rip/${path}`, { headers: getHeaders(), signal: AbortSignal.timeout(10000) });
      return response.ok ? await response.json() : null;
    } catch (error) {
      console.error(`Error fetching ${path}:`, error); // eslint-disable-line no-console
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return null;
};

/**
 * Get a mouse's type from its ID or type.
 *
 * @param {number|string} id The mouse ID or type.
 *
 * @return {Promise<string>} The type, or the ID as given when it's unknown.
 */
const getMouseType = async (id) => {
  if (!/^\d+$/.test(`${id}`)) {
    return `${id}`;
  }

  const mice = await getData('mice');
  return (Array.isArray(mice) ? mice : []).find((mouse) => `${mouse.id}` === `${id}`)?.type || `${id}`;
};

/**
 * Drop the " Cheese" the api's names end with ("Gouda Cheese"), as MHCT's names and the rate tables do.
 *
 * @param {string} name The cheese name.
 *
 * @return {string} The shorter name.
 */
const shortCheeseName = (name) => `${name || ''}`.replace(/ Cheese$/, '');

/**
 * Get the key for an attraction population's location, stage and cheese, with the cheese named
 * the way the rows show it, so "Mineral" and "Mineral Cheese" count as one.
 *
 * @param {Object} population The population.
 *
 * @return {string} The key.
 */
const setupKey = (population) => `${population.location}|${population.stage}|${shortCheeseName(population.cheese_name)}`;

/**
 * Whether one attraction population is a better pick for a setup than another: charmless first,
 * then the bigger sample, then the higher rate.
 *
 * @param {Object} population The population.
 * @param {Object} other      The one it's compared with.
 *
 * @return {boolean} Whether it's better.
 */
const isBetterPopulation = (population, other) => {
  const charmless = '-' === population.charm;
  if (charmless !== ('-' === other.charm)) {
    return charmless;
  }

  const sample = population.sample_size ?? 0;
  const otherSample = other.sample_size ?? 0;
  return sample === otherSample ? population.rate > other.rate : sample > otherSample;
};

/**
 * Get a mouse's attraction rates from the api's attraction data (MHCT's last year and MH-Tools),
 * as rows of location, stage, cheese and rate. Rows with a charm are only kept for a cheese with
 * no charmless row, so a charm's boost doesn't pass for the mouse's usual rate, but a mouse that
 * needs a charm (Coal Shoveller's Dusty Coal Charm, Dangerous Duo's Roof Rack Charm) still shows.
 *
 * @param {number|string} id The mouse ID or type.
 *
 * @return {Promise<Array|null>} The rows, best first, or null when the api couldn't be reached.
 */
const fetchMouseAttraction = async (id) => {
  const populations = await fetchApiJson(`attraction?mouse=${encodeURIComponent(await getMouseType(id))}`);
  if (!Array.isArray(populations)) {
    return null;
  }

  const charmlessSetups = new Set(populations.filter((population) => '-' === population.charm).map(setupKey));

  // MH-Tools and MHCT can both have a row for a setup, and once " Cheese" is cut from the names
  // they'd look like two of the same, so keep the charmless one, then the bigger sample.
  const setups = new Map();
  for (const population of populations) {
    const key = setupKey(population);
    if ('-' !== population.charm && charmlessSetups.has(key)) {
      continue;
    }

    if (!setups.has(key) || isBetterPopulation(population, setups.get(key))) {
      setups.set(key, population);
    }
  }

  return [...setups.values()]
    .map((population) => ({
      location: population.location_name,
      environment: population.location,
      stage: '-' === population.stage ? null : population.stage,
      // A mouse that needs a charm shows it with the cheese, where every view already looks.
      cheese: '-' === population.charm ? shortCheeseName(population.cheese_name) : `${shortCheeseName(population.cheese_name)} + ${population.charm_name}`,
      charm: '-' === population.charm ? null : population.charm_name,
      rate: Math.min(10000, Math.round(population.rate * 100)),
      total_hunts: population.sample_size,
    }))
    .filter((row) => row.rate > 0)
    .sort((a, b) => b.rate - a.rate);
};

/**
 * Get an item's drop rates from the api's item drop rates (MHCT's last two years), as rows of
 * location, stage, cheese and rate. Charm and aura loot any mouse can drop has none.
 *
 * @param {number|string} id The item ID or type.
 *
 * @return {Promise<Array>} The rows, best first.
 */
const fetchItemDropRates = async (id) => {
  const rows = await fetchApiJson(`item-drop-rates/${encodeURIComponent(id)}`);
  if (!Array.isArray(rows)) {
    return [];
  }

  return rows
    .filter((row) => row.drop_likelihood > 0 && 'Fusion Fondue' !== row.cheese_name)
    .map((row) => ({ ...row, drop_likelihood: snapGuaranteedDrop(row.drop_likelihood) }))
    .map((row) => ({
      location: row.location,
      stage: '-' === row.mhct_stage ? null : row.mhct_stage,
      cheese: shortCheeseName(row.cheese_name),
      drop_pct: row.drop_likelihood,
      rate: Math.min(10000, Math.round(row.drop_likelihood * 100)),
      total_catches: row.catches,
    }));
};

/**
 * Fetch MHCT's own rates for a mouse or item, through the api.
 *
 * @param {string} id     ID to fetch the rates for, either mouse or item ID.
 * @param {string} type   Type of rate to fetch, either 'mouse' or 'item'.
 * @param {string} filter MHCT time filter, e.g. 'hlwn_26', or empty for all time.
 *
 * @return {Promise<Array>} The rates, empty if none were found.
 */
const fetchMhctRates = async (id, type, filter = '') => {
  const isItem = 'item' === type;
  const rows = await fetchApiJson(`${isItem ? 'mhct-item' : 'mhct'}/${id}${filter ? `-${filter}` : ''}`);
  if (!Array.isArray(rows)) {
    return [];
  }

  return rows
    .filter((rate) => !isItem || (rate.drop_pct > 0 && 'Fusion Fondue' !== rate.cheese && rate.total_catches >= 50))
    .map((rate) => (isItem ? { ...rate, rate: Number.parseInt(rate.drop_pct * 100) } : rate))
    .map((rate) => ({ ...rate, rate: rate.rate >= 9990 ? 10000 : rate.rate }))
    .filter((rate) => rate.rate > 0);
};

/**
 * Fetch the rates for a mouse or item and cache them.
 *
 * @param {string} id       ID to fetch the rates for, either mouse or item ID.
 * @param {string} type     Type of rate to fetch, either 'mouse' or 'item'.
 * @param {string} cacheKey Cache key to store the rates under.
 *
 * @return {Promise<Array>} The rates, empty if none were found.
 */
const fetchArForMouse = async (id, type, cacheKey) => {
  // No sense in fetching the data for the m400 mouse.
  // eslint-disable-next-line eqeqeq
  if ('item' !== type && (id === 'm400' || id == 547)) {
    return [];
  }

  if ('item' === type) {
    const rates = await fetchItemDropRates(id);
    if (rates.length) {
      await cacheSet(cacheKey, rates);
    }

    return rates;
  }

  // A mouse missing from the last year's data (one that's been retired, say) can still have
  // MHCT's all-time rates. Those are only cached when the api answered, so an outage doesn't
  // leave the fallback in place for days.
  const rates = await fetchMouseAttraction(id);
  if (rates?.length) {
    await cacheSet(cacheKey, rates);
    return rates;
  }

  const fallback = await fetchMhctRates(id, type);
  if (fallback.length && rates) {
    await cacheSet(cacheKey, fallback);
  }

  return fallback;
};

/**
 * Get the attraction rates for a mouse, or the drop rates for an item, best first.
 *
 * @param {string}  id                ID to get the attraction rate for, either mouse or item ID.
 * @param {string}  type              Type of attraction rate to get, either 'mouse' or 'item'.
 * @param {Object}  options           Options.
 * @param {boolean} options.cacheOnly Only return cached rates, don't fetch missing ones.
 *
 * @return {Array|boolean} Array of attraction rates or false if not found.
 */
const getArForMouse = async (id, type = 'mouse', options = {}) => {
  // v2: the api's own attraction and drop rate data, rather than MHCT's.
  return getCachedRates(`ar-v2-${type}-${id}`, options, (cacheKey) => fetchArForMouse(id, type, cacheKey));
};

/**
 * Get MHCT's own all-time rates for a mouse or item, for when they need to match MHCT's location
 * and stage names exactly.
 *
 * @param {string}  id                ID to get the rates for, either mouse or item ID.
 * @param {string}  type              Type of rate to get, either 'mouse' or 'item'.
 * @param {Object}  options           Options.
 * @param {boolean} options.cacheOnly Only return cached rates, don't fetch missing ones.
 *
 * @return {Array|boolean} Array of rates or false if not found.
 */
const getMhctArForMouse = async (id, type = 'mouse', options = {}) => {
  return getCachedRates(`${type}-${id}`, options, async (cacheKey) => {
    const rates = await fetchMhctRates(id, type);
    if (rates.length) {
      await cacheSet(cacheKey, rates);
    }

    return rates;
  });
};

/**
 * Get cached rates, or fetch them once however many callers ask at the same time.
 *
 * @param {string}   cacheKey          The cache key.
 * @param {Object}   options           Options.
 * @param {boolean}  options.cacheOnly Only return cached rates, don't fetch missing ones.
 * @param {Function} fetchRates        Fetches and caches the rates, given the cache key.
 *
 * @return {Promise<Array|boolean>} The rates, or false when only the cache was asked and it's empty.
 */
const getCachedRates = async (cacheKey, options, fetchRates) => {
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return cached;
  }

  if (options.cacheOnly) {
    return false;
  }

  if (!inflightArRequests.has(cacheKey)) {
    inflightArRequests.set(
      cacheKey,
      fetchRates(cacheKey).finally(() => inflightArRequests.delete(cacheKey))
    );
  }

  return inflightArRequests.get(cacheKey);
};

/**
 * Get the attraction rate text for the given mouse or item.
 *
 * @param {string} id   ID to get the attraction rate for, either mouse or item ID.
 * @param {string} type Type of attraction rate to get, either 'mouse' or 'item'.
 *
 * @return {string|boolean} Attraction rate text or false if not found.
 */
const getArText = async (id, type = 'mouse') => {
  const rates = await getArForMouse(id, type);
  if (!rates || rates.length === 0) {
    return false;
  }

  const rate = rates[0];
  if (!rate) {
    return false;
  }

  return (rate.rate / 100).toFixed(2);
};

/**
 * Get the highest attraction rate for the given mouse or item.
 *
 * @param {string}  id                ID to get the attraction rate for, either mouse or item ID.
 * @param {string}  type              Type of attraction rate to get, either 'mouse' or 'item'.
 * @param {Object}  options           Options.
 * @param {boolean} options.cacheOnly Only use cached rates, don't fetch missing ones.
 *
 * @return {string|boolean} Attraction rate text or false if not found.
 */
const getHighestArForMouse = async (id, type = 'mouse', options = {}) => {
  const rates = await getArForMouse(id, type, options);
  if (!rates || rates.length === 0) {
    return 0;
  }

  // make sure the rates aren't an empty object
  if (Object.keys(rates).length === 0 && rates.constructor === Object) {
    return 0;
  }

  // make sure we can sort the rates
  if (!rates.sort) {
    return 0;
  }

  rates.sort((a, b) => b.rate - a.rate);

  const rate = rates[0];
  if (!rate) {
    return 0;
  }

  return rate.rate / 100;
};

/**
 * Get all the locations the given mouse can be found in, best rate first.
 *
 * @param {Object} mouse Mouse to get the locations for.
 * @param {string} type  Type of mouse, either 'mouse' or 'item'.
 *
 * @return {Array} Location objects, empty if none were found.
 */
const getLocationsForMouse = async (mouse, type = 'mouse') => {
  const [environments, rates] = await Promise.all([getRateEnvironments(), getArForMouse(mouse, type)]);

  if (!rates || rates.length === 0) {
    return [];
  }

  const locations = new Map();
  for (const rate of rates) {
    const originalName = rate.location;
    const environment = getEnvironmentForRate(rate, environments);

    if (!environment) {
      continue;
    }

    // Return a copy with the original (e.g. twisted) name, so we don't modify the shared
    // environments data, and with the best rate there.
    if (!locations.has(environment.id)) {
      locations.set(environment.id, { ...environment, name: originalName, rate: rate.rate });
    } else if (rate.rate > locations.get(environment.id).rate) {
      locations.get(environment.id).rate = rate.rate;
    }
  }

  return [...locations.values()];
};

/**
 * Get every environment a rate can be recorded in, event locations included.
 *
 * @return {Promise<Array>} The environments.
 */
const getRateEnvironments = async () => {
  const [environments, events] = await Promise.all([getData('environments'), getData('environments-events')]);
  return [...(Array.isArray(environments) ? environments : []), ...(Array.isArray(events) ? events : [])];
};

// MHCT logs these areas under their own names, but they're part of one location in the game.
const rateLocationAliases = {
  'Twisted Garden': 'Living Garden',
  'Sand Crypts': 'Sand Dunes',
  'Cursed City': 'Lost City',
};

/**
 * Get the environment an attraction or drop rate was recorded in.
 *
 * @param {Object} rate         The rate.
 * @param {Array}  environments The environments.
 *
 * @return {Object|undefined} The environment, if there is one.
 */
const getEnvironmentForRate = (rate, environments) => {
  // Some areas have their own IDs (twisted_garden) that aren't game environments, so fall back to the name.
  const byId = rate.environment ? (environments || []).find((env) => env.id === rate.environment) : undefined;
  if (byId) {
    return byId;
  }

  const name = rateLocationAliases[rate.location] || rate.location;
  return (environments || []).find((env) => env.name === name);
};

/**
 * Get the best AR location for the given mouse.
 *
 * @param {Object} mouse Mouse to get the location for.
 * @param {string} type  Type of mouse, either 'mouse' or 'item'.
 *
 * @return {Object|boolean} Location object or false if not found.
 */
const getLocationForMouse = async (mouse, type = 'mouse') => {
  const locations = await getLocationsForMouse(mouse, type);
  return locations.length ? locations[0] : false;
};

let _showMapPreviewDialog;
const replaceShowMapPreviewDialog = () => {
  if (_showMapPreviewDialog) {
    return;
  }

  _showMapPreviewDialog = hg.controllers.TreasureMapController.showMapPreviewDialog;

  hg.controllers.TreasureMapController.showMapPreviewDialog = function (map, data) {
    _showMapPreviewDialog.call(this, map, data);
    doEvent('map_show_map_preview', { map, data });
  };
};

let _hideDialog;
const replaceShowMapPreviewDialogClose = () => {
  if (_hideDialog) {
    return;
  }

  _hideDialog = hg.controllers.TreasureMapController.hideDialog;

  hg.controllers.TreasureMapController.hideDialog = function () {
    _hideDialog.call(this);
    doEvent('map_hide_map_preview');
  };
};

const addMapPreviewListeners = () => {
  replaceShowMapPreviewDialog();
  replaceShowMapPreviewDialogClose();
};

export {
  mapper,
  pruneMapCaches,
  mapData,
  mapModel,
  getMapData,
  setMapData,
  addMHCTData,
  showTravelConfirmation,
  getArEl,
  getArElForLocation,
  getArForMouse,
  getMhctArForMouse,
  getHighestArForMouse,
  getLastMaptain,
  setLastMaptain,
  cacheFinishedMap,
  cacheMaptainFromMapData,
  getLocationForMouse,
  getLocationsForMouse,
  showTravelConfirmationNoDetails,
  addMapPreviewListeners,
};
