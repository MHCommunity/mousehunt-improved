import { getData, sessionGet, sessionSet } from './data';
import { onNavigation, onTravel } from './events';
import { debuglog } from './debug';
import { getCurrentPage } from './page-current';
import { getFlag } from './flags';
import { runOutsideLifecycle } from './lifecycle';

/**
 * Check to make sure we have the required global functions we need.
 *
 * @return {boolean} Whether we have the required functions.
 */
const isApp = () => {
  return typeof app !== 'undefined' && typeof user !== 'undefined' && typeof hg !== 'undefined' && typeof eventRegistry !== 'undefined';
};

/**
 * Check if the current page is an image.
 *
 * @param {string} path The path to check.
 *
 * @return {boolean} Whether we're in an image.
 */
const isUnsupportedFile = (path = false) => {
  path = path || window.location.pathname;

  // Don't load on the puzzle image page.
  if ('puzzleimage.php' === path) {
    return true;
  }

  return /\.(jpeg|jpg|gif|png|svg|json|css|js)$/i.test(path);
};

/**
 * Check if we're in an iframe.
 *
 * @return {boolean} Whether we're in an iframe.
 */
const isiFrame = () => {
  return window.self !== window.top;
};

/**
 * Check if the legacy HUD is enabled.
 *
 * @return {boolean} Whether the legacy HUD is enabled.
 */
const isLegacyHUD = () => {
  return getFlag('legacy-hud') || hg?.utils?.PageUtil?.isLegacy?.();
};

/**
 * Check if the user is logged in.
 *
 * @return {boolean} True if the user is logged in, false otherwise.
 */
const isLoggedIn = () => {
  return !!(window.user?.user_id && 'login' !== getCurrentPage());
};

/**
 * Check if dark mode is enabled.
 *
 * @return {boolean} True if dark mode is enabled, false otherwise.
 */
const isDarkMode = () => {
  return !!getComputedStyle(document.documentElement).getPropertyValue('--mhdm-white');
};

/**
 * Check for MHCT.
 *
 * @return {boolean} Whether MHCT is installed or not.
 */
const isMHCT = () => {
  return !!document.querySelector('#mhhh_version');
};

/**
 * Check if the overlay is visible.
 *
 * @return {boolean} True if the overlay is visible, false otherwise.
 */
const isOverlayVisible = () => {
  return typeof activejsDialog !== 'undefined' && activejsDialog?.isVisible();
};

const bodyClasses = { added: new Set(), removed: new Set() };
let bodyClassListenersAdded = false;

/**
 * Put back every persistent body class, since the game resets the body's classes on navigation and travel.
 */
const reapplyBodyClasses = () => {
  if (bodyClasses.added.size) {
    document.body.classList.add(...bodyClasses.added);
  }
};

/**
 * Register the shared navigation and travel listeners that keep persistent body classes applied.
 */
const addBodyClassListeners = () => {
  if (bodyClassListenersAdded) {
    return;
  }

  bodyClassListenersAdded = true;

  // Registered once for every caller, so they mustn't belong to whichever module got here first.
  runOutsideLifecycle(() => {
    onNavigation(reapplyBodyClasses);
    onTravel(null, {
      /**
       * Callback to add the classes after travel.
       */
      callback: () => {
        setTimeout(reapplyBodyClasses, 500);
      },
    });
  });
};

/**
 * Add a body class that persists across navigation.
 *
 * @param {string}  className Class to add.
 * @param {boolean} force     Whether to force the class to be added.
 */
const addBodyClass = (className, force = false) => {
  if (!force && (bodyClasses.added.has(className) || bodyClasses.removed.has(className))) {
    return;
  }

  bodyClasses.added.add(className);
  document.body.classList.add(className);
  addBodyClassListeners();
};

/**
 * Remove a body class that persists across navigation.
 *
 * @param {string} className Class to remove.
 */
const removeBodyClass = (className) => {
  bodyClasses.added.delete(className);
  bodyClasses.removed.add(className);
  document.body.classList.remove(className);
};

/**
 * Remove a body class by prefix, useful for removing all classes that start with a certain string.
 *
 * @param {string} prefix The prefix to remove.
 */
const removeBodyClassByPrefix = (prefix) => {
  for (const className of bodyClasses.added) {
    if (className.startsWith(prefix)) {
      bodyClasses.added.delete(className);
    }
  }

  [...document.body.classList].forEach((className) => {
    if (className.startsWith(prefix)) {
      document.body.classList.remove(className);
    }
  });
};

/**
 * Remove items the marketplace hides (retired baskets, kits, etc.) from a list of items.
 *
 * @param {Array} items The items, each with an `id` and `name`.
 *
 * @return {Array} The items that aren't hidden.
 */
const removeMarketplaceHiddenItems = async (items) => {
  const hiddenItems = await getData('marketplace-hidden-items');
  if (!Array.isArray(hiddenItems) || !hiddenItems.length) {
    return items;
  }

  const hiddenIds = new Set(hiddenItems.map((item) => Number(item.id)));
  const hiddenNames = new Set(hiddenItems.map((item) => item.name));

  return items.filter((item) => !hiddenIds.has(Number(item.id)) && !hiddenNames.has(item.name));
};

/**
 * Get the tradable items.
 *
 * @param {string}  valueKey             Which key to use for the value. 'all' will return the entire object.
 * @param {Object}  options              Options.
 * @param {boolean} options.removeHidden Whether to remove items the marketplace hides.
 *
 * @return {Array} Array of tradable items.
 */
const getTradableItems = async (valueKey = 'all', { removeHidden = false } = {}) => {
  let tradableItems = await getData('items-tradable');
  if (!tradableItems) {
    return [];
  }

  if (removeHidden) {
    tradableItems = await removeMarketplaceHiddenItems(tradableItems);
  }

  tradableItems = tradableItems.toSorted((a, b) => a.name.localeCompare(b.name));

  if ('all' === valueKey) {
    return tradableItems;
  }

  return tradableItems.map((item) => ({
    name: item.name,
    value: item[valueKey],
    type: item.type,
    image: item.image,
  }));
};

// In-flight and just-finished requests, keyed by url and form data. Entries
// are dropped shortly after they settle so responses aren't kept around.
const requests = new Map();
const requestReuseWindow = 350;
const requestSpacing = 100;
const requestTimeout = 30000;
let nextRequestAt = 0;

/**
 * POST a request to the server and return the response.
 *
 * @async
 * @param {string}  url        The url to post to, not including the base url.
 * @param {Object}  formData   The form data to post.
 * @param {boolean} skipChecks Whether to skip the checks for an existing request.
 * @param {Object}  skipOpts   Options to skip certain form data.
 *
 * @return {Promise} The response.
 */
const doRequest = async (url, formData = {}, skipChecks = false, skipOpts = {}) => {
  if (getFlag('disable-requests')) {
    return;
  }

  if (!isLoggedIn()) {
    return;
  }

  // If we don't have the needed params, bail.
  if ('undefined' === typeof lastReadJournalEntryId || 'undefined' === typeof user) {
    return;
  }

  // If our needed params are empty, bail.
  if (!lastReadJournalEntryId || !user || !user?.unique_hash) {
    return;
  }

  const requestKey = Object.keys(formData).length ? `${url}-${JSON.stringify(formData)}` : url;

  // Share a request that's still running or that just finished.
  const existing = requests.get(requestKey);
  if (existing && !skipChecks) {
    debuglog('utils-data', `Reusing request: ${requestKey}`);
    return existing.promise;
  }

  const entry = { promise: sendRequest(url, formData, skipOpts) };
  requests.set(requestKey, entry);

  entry.promise.then((data) => {
    // Failed requests can be retried right away, successful ones are shared briefly.
    setTimeout(
      () => {
        if (requests.get(requestKey) === entry) {
          requests.delete(requestKey);
        }
      },
      false === data ? 0 : requestReuseWindow
    );
  });

  return entry.promise;
};

/**
 * Send a request to the server, spacing requests out so we don't flood it.
 *
 * @param {string} url      The url to post to, not including the base url.
 * @param {Object} formData The form data to post.
 * @param {Object} skipOpts Options to skip certain form data.
 *
 * @return {Promise<Object|string|false>} The response, or false on failure.
 */
const sendRequest = async (url, formData, skipOpts) => {
  const now = Date.now();
  const wait = nextRequestAt - now;
  nextRequestAt = Math.max(now, nextRequestAt) + requestSpacing;
  if (wait > 0) {
    await sleep(wait);
  }

  debuglog('utils-data', `Starting request: ${url}`, formData);

  // Build the form for the request.
  const form = new FormData();
  if (!skipOpts.skipSn && !skipOpts.skipAll) {
    form.append('sn', 'Hitgrab');
  }

  if (!skipOpts.skipHgIsAjax && !skipOpts.skipAll) {
    form.append('hg_is_ajax', 1);
  }

  if (!skipOpts.skipLastReadJournalEntryId && !skipOpts.skipAll) {
    form.append('last_read_journal_entry_id', lastReadJournalEntryId ?? 0);
  }

  if (!skipOpts.skipUh && !skipOpts.skipAll) {
    form.append('uh', user?.unique_hash ?? '');
  }

  // Add in the passed in form data.
  Object.keys(formData).forEach((key) => form.append(key, formData[key]));

  // Convert the form to a URL encoded string for the body.
  const requestBody = new URLSearchParams(form).toString();

  let response;

  try {
    response = await fetch(callbackurl ? `${callbackurl}${url}` : `https://www.mousehuntgame.com/${url}`, {
      method: 'POST',
      body: requestBody,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        // Temporarily off by default; opt back in with the 'requested-by-header' flag.
        ...(getFlag('requested-by-header') ? { 'X-Requested-By': `MouseHunt-Improved/${mhImprovedVersion}` } : {}),
      },
      signal: AbortSignal.timeout(requestTimeout),
    });
  } catch (error) {
    console.error(`Error fetching ${url}:`, error); // eslint-disable-line no-console

    return false;
  }

  try {
    return await (skipOpts.skipJson ? response.text() : response.json());
  } catch (error) {
    console.error(`Error parsing response for ${url}:`, error, url, formData, response); // eslint-disable-line no-console

    return false;
  }
};

/**
 * Sleep for a given number of milliseconds.
 *
 * @param {number} ms      The number of milliseconds to sleep.
 * @param {number} elapsed The time already elapsed.
 *
 * @return {Promise} A promise that resolves after the sleep.
 */
const sleep = async (ms, elapsed = 0) => {
  return new Promise((resolve) => setTimeout(resolve, ms - elapsed));
};

/**
 * Return true if platform is MacOS.
 *
 * Props @wordpress/keycodes.
 *
 * @param {Window?} _window Window object by default; used for DI testing.
 *
 * @return {boolean} True if MacOS; false otherwise.
 */
function isAppleOS(_window = null) {
  if (!_window) {
    if (typeof window === 'undefined') {
      return false;
    }

    _window = window;
  }

  const { platform } = _window.navigator;

  return platform.includes('Mac') || ['iPad', 'iPhone'].includes(platform);
}

/**
 * Check if the user has the mini CRE.
 *
 * @return {boolean} True if the user has the mini CRE; false otherwise.
 */
const hasMiniCRE = () => {
  if (sessionGet('has-mini-cre')) {
    return true;
  }

  if ('camp' !== getCurrentPage()) {
    return;
  }

  const cre = document.querySelector('.min-luck-button');
  sessionSet('has-mini-cre', !!cre);

  return !!cre;
};

/**
 * Uppercase the first letter of a string.
 *
 * @param {string} string The string to uppercase.
 *
 * @return {string} The string with the first letter uppercased.
 */
const uppercaseFirstLetter = (string) => {
  string = string.length ? string : ' ';
  return string.charAt(0).toUpperCase() + string.slice(1);
};

/**
 * Parse a number from text, stripping thousands separators (e.g. "12,345" -> 12345).
 *
 * @param {string|number} text The text to parse.
 *
 * @return {number} The parsed number, or 0 if it could not be parsed.
 */
const parseNumber = (text) => {
  if (text === null || text === undefined || '' === text) {
    return 0;
  }

  const value = Number.parseInt(String(text).replaceAll(',', ''), 10);
  return Number.isNaN(value) ? 0 : value;
};

/**
 * Parse a gold value from text, stripping commas and any trailing label
 * (e.g. "12,345 Gold" -> 12345).
 *
 * @param {string|number} text The text to parse.
 *
 * @return {number} The parsed number, or 0 if it could not be parsed.
 */
const parseGold = (text) => {
  if (!text) {
    return 0;
  }

  const value = Number.parseInt(String(text).split('Gold')[0].replaceAll(',', '').trim(), 10);
  return Number.isNaN(value) ? 0 : value;
};

/**
 * Format a number the way the game does (e.g. 12345 -> "12,345"), whatever language the browser is set to.
 *
 * @param {string|number} value   The value to format.
 * @param {Object}        options Options for `toLocaleString`, like `maximumFractionDigits`.
 *
 * @return {string} The formatted number, or the value as text if it isn't a number.
 */
const formatNumber = (value, options = {}) => {
  const number = Number('string' === typeof value ? value.replaceAll(',', '') : value || 0);
  return Number.isNaN(number) ? `${value}` : number.toLocaleString('en-US', options);
};

/**
 * Format a gold value with thousands separators and a "gold" suffix
 * (e.g. 12345 -> "12,345 gold").
 *
 * @param {string|number} value The value to format.
 *
 * @return {string} The formatted gold string.
 */
const formatGold = (value) => {
  return `${formatNumber(value)} gold`;
};

/**
 * Abbreviate a large number to one decimal place (1,200 -> "1.2k", 3,400,000 -> "3.4m").
 *
 * @param {number} num        The number to abbreviate.
 * @param {number} [decimals] The number of decimal places to keep.
 *
 * @return {string} The abbreviated number.
 */
const abbreviateNumber = (num, decimals = 1) => {
  if (num >= 1000000) {
    return `${Number((num / 1000000).toFixed(decimals))}m`;
  }

  if (num >= 1000) {
    return `${Number((num / 1000).toFixed(decimals))}k`;
  }

  return String(num);
};

/**
 * Clamp a value between a minimum and maximum.
 *
 * @param {number} value The value to clamp.
 * @param {number} min   The minimum value.
 * @param {number} max   The maximum value.
 *
 * @return {number} The clamped value.
 */
const clamp = (value, min, max) => {
  return Math.max(min, Math.min(max, value));
};

/**
 * Set multiple timeouts.
 *
 * @param {Function}     fn The function to run.
 * @param {Array|number} ms The milliseconds to wait.
 */
const setMultipleTimeout = (fn, ms) => {
  (Array.isArray(ms) ? ms : [ms]).forEach((time) => setTimeout(fn, time));
};

/**
 * Refresh the page after a delay.
 *
 * @param {number} delay The delay before refreshing the page.
 */
const refreshPage = (delay = 0) => {
  setTimeout(window.location.reload, delay);
};

/**
 * Debounce a function.
 *
 * @param {Function} func  The function to debounce.
 * @param {number}   delay The delay to debounce by.
 *
 * @return {Function} The debounced function.
 */
const debounce = (func, delay = 100) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
};

/**
 * Check if the version is higher.
 *
 * @param {string} version1 The first version.
 * @param {string} version2 The second version.
 *
 * @return {boolean} True if version1 is higher than version2; false otherwise.
 */
function isVersionHigher(version1, version2) {
  const version1Parts = version1.split('.').map(Number);
  const version2Parts = version2.split('.').map(Number);

  for (const [i, version1Part] of version1Parts.entries()) {
    if (version1Part > version2Parts[i]) {
      return true;
    } else if (version1Part < version2Parts[i]) {
      return false;
    }
  }

  return false;
}

/**
 * Unpluralize a string.
 *
 * @param {string} text The text to unpluralize.
 *
 * @return {string} The unpluralized text.
 */
const unpluralizeMap = {
  batteries: 'battery',
  boxes: 'box',
  branches: 'branch',
  cacti: 'cactus',
  candies: 'candy',
  catches: 'catch',
  children: 'child',
  flies: 'fly',
  fungi: 'fungus',
  geese: 'goose',
  leaves: 'leaf',
  mice: 'mouse',
  patches: 'patch',
  pennies: 'penny',
  pinches: 'pinch',
  statuses: 'status',
  stories: 'story',
  'SUPER|tokens+': 'super|token+',
  trenches: 'trench',
  pearls: 'pearl',
};
const unpluralizeRules = Object.entries(unpluralizeMap).map(([plural, singular]) => ({
  // Escape the plural so names like "SUPER|tokens+" match literally instead
  // of being read as regex alternation/quantifiers.
  regex: new RegExp(plural.replaceAll(/[$()*+.?[\\\]^{|}]/g, '\\$&'), 'gi'),
  singular,
}));

const unpluralize = (text) => {
  let result = text;

  for (const { regex, singular } of unpluralizeRules) {
    result = result.replace(regex, (match) => {
      if (match === match.toUpperCase()) {
        return singular.toUpperCase();
      }

      if (match[0] === match[0].toUpperCase()) {
        return singular.charAt(0).toUpperCase() + singular.slice(1);
      }

      return singular;
    });
  }

  return result;
};

/**
 * Compare two dot-separated version strings.
 *
 * @param {string} a The first version.
 * @param {string} b The second version.
 *
 * @return {number} Negative if a < b, positive if a > b, zero if equal.
 */
const compareVersions = (a, b) => {
  const aParts = `${a}`.split('.');
  const bParts = `${b}`.split('.');

  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const aPart = Number.parseInt(aParts[i], 10) || 0;
    const bPart = Number.parseInt(bParts[i], 10) || 0;

    if (aPart !== bPart) {
      return aPart - bPart;
    }
  }

  return 0;
};

export {
  compareVersions,
  doRequest,
  getTradableItems,
  removeMarketplaceHiddenItems,
  isApp,
  isiFrame,
  isUnsupportedFile,
  isLegacyHUD,
  isLoggedIn,
  isDarkMode,
  isMHCT,
  isOverlayVisible,
  addBodyClass,
  removeBodyClass,
  removeBodyClassByPrefix,
  isAppleOS,
  hasMiniCRE,
  sleep,
  uppercaseFirstLetter,
  parseNumber,
  parseGold,
  formatNumber,
  formatGold,
  abbreviateNumber,
  clamp,
  setMultipleTimeout,
  refreshPage,
  debounce,
  isVersionHigher,
  unpluralize,
};
