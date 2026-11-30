import { doRequest, getCurrentLocation, mapData } from '@utils';

/**
 * Highlight the current area in the map for Valour Rift.
 *
 * @return {boolean} Was the area highlighted?
 */
const areaHighlightingVrift = () => {
  if ('rift_valour' !== getCurrentLocation()) {
    return false;
  }

  let currentFloorState = (user.quests.QuestRiftValour.floor || 0) % 8;

  if (user.quests.QuestRiftValour.is_at_eclipse) {
    currentFloorState = 'eclipse';

    if (user.enviroment_atts.active_augmentations.tu) {
      currentFloorState = 'eclipse-uu';
    }
  } else if ('farming' === user.quests.QuestRiftValour.state) {
    currentFloorState = 'outside';
  }

  const floorCategory = document.querySelector(`.mouse-category-wrapper.mouse-category-vrift-${currentFloorState}`);
  if (!floorCategory) {
    return false;
  }

  floorCategory.classList.add('mouse-category-current-floor');

  return true;
};

/**
 * Highlight the current area in the map for Fort Rox.
 *
 * @return {boolean} Was the area highlighted?
 */
const areaHighlightingFrox = () => {
  if ('fort_rox' !== getCurrentLocation()) {
    return false;
  }

  let mapArea = 'day';

  if (user.quests.QuestFortRox) {
    const phase = user.quests.QuestFortRox.current_phase || 'day';

    if ('day' === phase) {
      mapArea = 'day';
    } else if ('dawn' === phase) {
      mapArea = 'dawn';
    } else if ('night' === phase) {
      // const stage = user.quests.QuestFortRox.current_stage || '';
      // this is where we return
      // first-light-utter-darkness, twilight-midnight-pitch, or night
      mapArea = 'night';
    }
  }

  const floorCategory = document.querySelector(`.mouse-category-wrapper.mouse-category-${mapArea}`);
  if (!floorCategory) {
    return false;
  }

  floorCategory.classList.add('mouse-category-current-floor');

  return true;
};

/**
 * Highlight the current area in the map for Floating Islands.
 *
 * @return {boolean} Was the area highlighted?
 */
const areaHighlightingFloatingIslands = () => {
  if ('floating_islands' !== getCurrentLocation()) {
    return false;
  }

  const fiAtts = user?.quests?.QuestFloatingIslands?.hunting_site_atts || {};

  let islandType = '';
  if (fiAtts.is_high_tier_island) {
    islandType = 'hai';
  } else if (fiAtts.is_low_tier_island) {
    islandType = 'lai';
  } else if (fiAtts.is_vault_island) {
    islandType = 'sp';
  }

  const powerTypeMappings = {
    arcn: 'arcane',
    frgttn: 'forgotten',
    hdr: 'hydro',
    shdw: 'shadow',
    drcnc: 'draconic',
    law: 'law',
    phscl: 'physical',
    tctcl: 'tactical',
  };

  const islandPowerType = powerTypeMappings[fiAtts.island_power_type] || '';

  const floorCategory =
    'sp' === islandType
      ? document.querySelector('.mouse-category-wrapper.mouse-category-esp-sky_palace')
      : document.querySelector(`.mouse-category-wrapper.mouse-category-esp-${islandPowerType}`);
  if (!floorCategory) {
    return false;
  }

  floorCategory.classList.add('mouse-category-current-floor');

  const floorSubCategory = floorCategory.querySelector(`.mouse-subcategory-${islandType}`);
  if (floorSubCategory) {
    floorSubCategory.classList.add('mouse-subcategory-current-floor');
  }

  return true;
};

const areaHighlightingSchoolOfSorcery = () => {
  if ('school_of_sorcery' !== getCurrentLocation()) {
    return false;
  }

  if (!user?.quests?.QuestSchoolOfSorcery?.in_course) {
    return false;
  }

  const powerType = user?.quests?.QuestSchoolOfSorcery?.current_course?.power_type || '';
  const bait = user.bait_item_id || 0;

  const baitIds = {
    114: 'sb',
    1967: 'sb', // empowered sb.
    3703: 'aac',
    3704: 'mmc',
  };

  if (!powerType || !baitIds[bait]) {
    return false;
  }

  const floorCategory = document.querySelector(`.mouse-category-wrapper.mouse-category-sos-${powerType}-${baitIds[bait]}`);
  if (!floorCategory) {
    return false;
  }

  floorCategory.classList.add('mouse-category-current-floor');

  return true;
};

const areaHighlightingWarpath = () => {
  if ('desert_warpath' !== getCurrentLocation()) {
    return false;
  }

  const wave = Number.parseInt(user?.viewing_atts?.desert_warpath?.wave, 10) || 0;

  if (!wave) {
    return false;
  }

  const waveCategory = document.querySelector(`.mouse-category-wrapper.mouse-category-warpath-wave-${wave}`);
  if (!waveCategory) {
    return false;
  }

  waveCategory.classList.add('mouse-category-current-floor');

  return true;
};

const areaHighlightingHalloween = () => {
  if ('halloween_event_location' !== getCurrentLocation()) {
    return false;
  }

  const equippedBaitId = user.bait_item_id || 0;

  const idToCategory = {
    3305: 'monterey-Jack',
    3306: 'bonefort',
    3307: 'polter-geitost',
    3308: 'scream',
  };

  const mapCategory = document.querySelector(`.mouse-category-wrapper.mouse-category-${idToCategory[equippedBaitId] || 'standard'}`);
  if (mapCategory) {
    mapCategory.classList.add('mouse-category-current-floor');
    return true;
  }

  return true;
};

/**
 * Highlight the current area in the map for Cerulean Skyport.
 *
 * @return {boolean} Was the area highlighted?
 */
const areaHighlightingCeruleanSkyport = () => {
  if ('cerulean_skyport' !== getCurrentLocation()) {
    return false;
  }

  const quest = user?.quests?.QuestCeruleanSkyport;
  if (!quest) {
    return false;
  }

  const shipmentToCategory = {
    gas_shipment: 'atmo',
    cloudstone_shipment: 'mining',
    spice_shipment: 'spice',
  };

  // Back at the port the bait is what tells the two dockside groups apart: the
  // scrap mice come to Sky Pirate Swiss, and their boss to Aurora Bocconcini.
  const baitToCategory = {
    3090: 'dock', // Sky Pirate Swiss Cheese.
    4087: 'dock', // Aurora Bocconcini Cheese.
  };

  let area;
  if (quest.is_shipping) {
    area = shipmentToCategory[quest.current_shipment?.type];
  } else if (quest.is_intercepting) {
    area = 'raid';
  } else {
    area = baitToCategory[user.bait_item_id || 0] || 'standard';
  }

  if (!area) {
    return false;
  }

  const areaCategory = document.querySelector(`.mouse-category-wrapper.mouse-category-cs-${area}`);
  if (!areaCategory) {
    return false;
  }

  areaCategory.classList.add('mouse-category-current-floor');

  // Aurora Bocconcini is what draws out each area's boss, and every area that has one
  // keeps it in a subcategory of its own. The port and a raid have no boss to point at.
  if (4087 === Number.parseInt(user.bait_item_id, 10)) {
    const bossSubcategory = areaCategory.querySelector('.mouse-subcategory-abc');
    if (bossSubcategory) {
      bossSubcategory.classList.add('mouse-subcategory-current-floor');
    }
  }

  return true;
};

/**
 * Get the user's profile picture.
 *
 * @return {Promise} The user's profile picture.
 */
const getProfilePic = async () => {
  const userData = await doRequest('managers/ajax/pages/friends.php', {
    action: 'get_friends_by_snuids',
    'snuids[]': user.sn_user_id,
  });

  return userData?.friends?.[0]?.profile_pic || 'https://www.mousehuntgame.com//images/ui/friends/anonymous_user.png';
};

/**
 * Add the user's profile picture to the current floor.
 */
const addProfilePicToCurrentFloor = async () => {
  const existing = document.querySelector('#mh-mapper-current-floor-profile-pic');
  if (existing) {
    return;
  }

  const profPic = await getProfilePic();

  const styleElement = document.createElement('style');
  styleElement.id = 'mh-mapper-current-floor-profile-pic';
  styleElement.textContent = `.mouse-category-wrapper.mouse-category-current-floor .mouse-category-header::after {
    background-image: url(${profPic});
  }`;
  document.body.append(styleElement);
};

/**
 * Highlight the current area in the map.
 */
export default () => {
  const data = mapData();
  if (!data) {
    return;
  }

  const mapType = data.map_type;

  const existing = document.querySelector('.mouse-category-current-floor');
  if (existing) {
    existing.classList.remove('mouse-category-current-floor');
  }

  const existingSubcategory = document.querySelector('.mouse-subcategory-current-floor');
  if (existingSubcategory) {
    existingSubcategory.classList.remove('mouse-subcategory-current-floor');
  }

  let added = false;
  switch (mapType) {
    case 'sky_palace':
      added = areaHighlightingFloatingIslands();
      break;
    case 'fort_rox':
      added = areaHighlightingFrox();
      break;
    case 'valour_rift':
      added = areaHighlightingVrift();
      break;
    case 'school_of_sorcery':
      added = areaHighlightingSchoolOfSorcery();
      break;
    case 'warpath':
      added = areaHighlightingWarpath();
      break;
    case 'halloween_trick_2021':
      added = areaHighlightingHalloween();
      break;
    case 'halloween_treat_2021':
      added = areaHighlightingHalloween();
      break;
    case 'cerulean_skyport':
      added = areaHighlightingCeruleanSkyport();
      break;
    default:
      break;
  }

  if (added) {
    addProfilePicToCurrentFloor();
  }
};
