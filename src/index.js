import * as Sentry from '@sentry/browser';

import {
  compareVersions,
  dbVersion,
  addSettingForModule,
  checkForDataUpdates,
  createPopup,
  debug,
  debuglog,
  doEvent,
  doInternalEvent,
  getAnonymousUserHash,
  getFlag,
  getGlobal,
  getSetting,
  isApp,
  isUnsupportedFile,
  isiFrame,
  loadLiveModule,
  maybeDoMaintenance,
  onNavigation,
  pruneMapCaches,
  pruneStorage,
  registerLiveModule,
  setGlobal,
  showLoadingError,
} from '@utils';

import update from './updates/index.js';

import * as imported from './modules/*/index.js'; // eslint-disable-line import/no-unresolved
const modules = imported;

const categories = [
  { id: 'required', name: 'Always Loaded' },
  { id: 'personalization', name: 'Personalization' },
  { id: 'interface', name: 'Interface' },
  { id: 'hunting-traps', name: 'Hunting & Traps' },
  { id: 'journal', name: 'Journal' },
  { id: 'maps-mice', name: 'Maps & Mice' },
  { id: 'locations', name: 'Travel & Locations' },
  { id: 'location-huds', name: 'Location HUDs' },
  { id: 'inventory-shops', name: 'Inventory & Shops' },
  { id: 'quests-tournaments', name: 'Quests & Tournaments' },
  { id: 'friends-gifts', name: 'Friends & Gifts' },
  { id: 'progress-stats', name: 'Progress & Stats' },
  { id: 'beta', name: 'Beta & Experiments' },
  { id: 'advanced', name: 'Advanced' },
];

/**
 * Validate a module's metadata.
 *
 * @param {Object} module The module to validate.
 */
const validateModuleMetadata = (module) => {
  if (!module?.id || !module?.type || 'function' !== typeof module?.load) {
    throw new Error(`Invalid module definition: ${module?.id || 'unknown module'}`);
  }
};

/**
 * Group modules by category without mutating the category definitions.
 *
 * @return {Array} Categories with grouped modules.
 */
const getCategoriesWithModules = () => {
  const categoriesWithModules = categories.map((category) => ({
    ...category,
    modules: [],
  }));

  modules.forEach((module) => {
    validateModuleMetadata(module);

    const category = categoriesWithModules.find((item) => item.id === module.type);
    if (!category) {
      debug(`Unknown module category: ${module.type}`);
      return;
    }

    category.modules.push(module);
  });

  for (const category of categoriesWithModules) {
    category.modules.sort((a, b) => {
      const orderA = a.order ?? 1;
      const orderB = b.order ?? 1;

      if (orderA !== orderB) {
        return orderA - orderB;
      }

      return (a.sortName || a.name || a.id).localeCompare(b.sortName || b.name || b.id);
    });
  }

  return categoriesWithModules;
};

/**
 * Load each category's enabled modules in parallel, skipping any with a `no-<id>` flag.
 *
 * @param {Array} categoriesWithModules Categories with modules to load.
 *
 * @return {Promise<Array>} The modules that failed to load, with their errors.
 */
const loadModules = async (categoriesWithModules = getCategoriesWithModules()) => {
  // Don't load if already loaded.
  if (getGlobal('loaded')) {
    debug('Already loaded, exiting.');
    return;
  }

  // Track modules to load.
  const load = [];

  // Track loaded modules.
  const allLoadedModules = [];
  const moduleErrors = [];

  for (const category of categoriesWithModules) {
    const loadedModules = [];

    for (const module of category.modules) {
      // Skip loading if the `no-<module.id>` flag is set.
      if (getFlag(`no-${module.id}`)) {
        continue;
      }

      // If the module is always loaded, or if the category is required, or if the module is enabled, load it.
      const shouldLoad = module.alwaysLoad || 'required' === category.id || getSetting(module.id, module.default) || getFlag(`load-${module.id}`);

      if (module.liveToggle) {
        registerLiveModule(module, !!shouldLoad);
      }

      if (shouldLoad) {
        load.push(
          Promise.resolve()
            .then(() => (module.liveToggle ? loadLiveModule(module.id) : module.load()))
            .then(() => {
              loadedModules.push(module.id);
              allLoadedModules.push(module.id);
              return module.id;
            })
            .catch((error) => {
              moduleErrors.push({ module, error });
              debug(`Error loading "${module.id}"`, error);
              return null;
            })
        );
      }
    }

    if (getSetting('debug.module-loading', false)) {
      debuglog('module-loading', `Loaded ${category.modules.length} ${category.id} modules`, loadedModules);
    }
  }

  await Promise.all(load);

  // A broken module is reported but doesn't stop the rest from finishing.
  if (moduleErrors.length > 0 && getSetting('error-reporting', true)) {
    moduleErrors.forEach(({ error }) => Sentry.captureException(error));
  }

  setGlobal('modules', allLoadedModules);

  return moduleErrors;
};

/**
 * Get the name of a build for the duplicate install notice.
 *
 * @param {string} platform The build's platform.
 *
 * @return {string} The name.
 */
const getPlatformName = (platform) => ('userscript' === platform ? 'userscript' : 'browser extension');

/**
 * Tell the player that MouseHunt Improved is installed twice, unless they've dismissed it.
 *
 * @param {Object} running          The copy that's running.
 * @param {string} running.version  Its version.
 * @param {string} running.platform Its platform.
 */
const showDuplicateInstallNotice = (running) => {
  const dismissedKey = 'mousehunt-improved-duplicate-install-dismissed';
  if ('dismissed' === localStorage.getItem(dismissedKey)) {
    return;
  }

  const runningName = getPlatformName(running.platform);
  const thisName = getPlatformName(mhImprovedPlatform);
  const reason = compareVersions(running.version, mhImprovedVersion) > 0 ? ", since it's newer" : '';
  const message =
    runningName === thisName
      ? `You have two copies of the ${thisName}. Remove one of them.`
      : `You have the ${runningName} (v${running.version}) and the ${thisName} (v${mhImprovedVersion}). Only the ${runningName} is running${reason}. Remove one of them; the browser extension is recommended.`;

  const popup = createPopup({
    title: 'MouseHunt Improved is installed twice',
    content: `<p>${message}</p>
      <button class="mh-improved-duplicate-install-dismiss mousehuntActionButton small gray"><span>Don't show this again</span></button>`,
    className: 'mh-improved-duplicate-install-popup',
  });

  document.querySelector('.mh-improved-duplicate-install-dismiss')?.addEventListener('click', () => {
    localStorage.setItem(dismissedKey, 'dismissed');
    popup?.hide();
  });
};

/**
 * Initialize the script.
 */
const init = async () => {
  if (isUnsupportedFile()) {
    debug('Skipping unsupported filetype.');
    return;
  }

  // Make sure we're not inside an iframe.
  if (isiFrame()) {
    debug('Loading inside an iframe is not supported.');
    return;
  }

  // Make sure the global MouseHunt functions are available.
  if (!isApp()) {
    maybeDoMaintenance();
    debug('Global MouseHunt functions not found.');
    return;
  }

  // Make sure the event registry is available.
  if (!eventRegistry) {
    debug('Event registry not found.');
    return;
  }

  // Only one copy runs per page. A second copy (the extension and the userscript both installed)
  // would run the updates and write settings alongside the first, so it stops before touching storage.
  // A newer userscript only wins if it gets here before the extension's main script.
  const running = getGlobal('running');
  if (running) {
    debug(`Already running v${running.version}-${running.platform}, exiting.`);
    showDuplicateInstallNotice(running);
    return;
  }

  // The extension marks the page before either copy loads, so a userscript that gets here first
  // still knows the extension is coming, and leaves the page to it if it's the same version or newer.
  const extensionVersion = document.documentElement.dataset.mhImprovedExtension;
  if ('userscript' === mhImprovedPlatform && extensionVersion && compareVersions(extensionVersion, mhImprovedVersion) >= 0) {
    debug(`The browser extension v${extensionVersion} is installed, exiting.`);
    showDuplicateInstallNotice({ version: extensionVersion, platform: 'extension' });
    return;
  }

  setGlobal('running', { version: mhImprovedVersion, platform: mhImprovedPlatform });

  excludeFromUserscript: if (getSetting('error-reporting', true)) {
    const injectedScript = document.querySelector('#mousehunt-improved-script');
    const extensionBaseUrl = new URL(injectedScript?.dataset.baseurl || injectedScript?.src || 'chrome-extension://fgjkidgknmkhnbeobehlfabjbignhkhm');

    Sentry.init({
      dsn: 'https://850af0a4f96b32d673a133c9353a3622@o4506583858348032.ingest.us.sentry.io/4506781071835136',
      maxBreadcrumbs: 50,
      debug: getSetting('debug.sentry', false),
      release: `mousehunt-improved@${mhImprovedVersion}`,
      environment: mhImprovedPlatform,
      initialScope: {
        tags: {
          platform: mhImprovedPlatform,
          version: mhImprovedVersion,
        },
        user: {
          id: await getAnonymousUserHash(),
        },
      },
      allowUrls: [
        // (chrome-extension|moz-extension)://<extension-id> becomes <extension-id>
        extensionBaseUrl.hostname,
      ],
      // These have no stack, so allowUrls can't drop them. The game rejects many promises with
      // no value (the Winter Hunt HUDs, map invites, preferences), other extensions on the page
      // throw the messaging errors when their background script isn't listening, and the game's
      // sounds are blocked until the player interacts with the page. Our database
      // layer recovers from VersionError itself, so one that reaches here came from another script
      // on the page opening our databases at an older version.
      ignoreErrors: [
        /^Non-Error promise rejection captured with value: (?:undefined|null)$/,
        'Could not establish connection. Receiving end does not exist.',
        'message channel closed before a response was received',
        /play\(\) failed because the user didn't interact with the document first/,
        'The play method is not allowed by the user agent or the platform in the current context',
        /The requested version \(\d+\) is less than the existing version/,
        'the stored database is a higher version than the version requested',
      ],
    });

    // The IndexedDB layer recovers from errors instead of throwing, so report
    // its repairs and final failures as warnings to keep visibility into how
    // often they happen. Deduped per page load per database and error type.
    const reportedDatabaseIssues = new Set();
    window.addEventListener('mh-improved-db-issue', (event) => {
      const { context, databaseName, errorName, errorMessage } = event?.detail || {};

      const key = `${context}:${databaseName}:${errorName}`;
      if (reportedDatabaseIssues.has(key)) {
        return;
      }

      reportedDatabaseIssues.add(key);
      Sentry.captureMessage(`IndexedDB ${context} for "${databaseName}"${errorName ? `: ${errorName}` : ''}${errorMessage ? `: ${errorMessage}` : ''}`, 'warning');
    });

    // We only open our databases at dbVersion or with no version, so an open at any other
    // version is another copy of MouseHunt Improved, such as a 0.40.x build that stopped updating.
    // Its VersionErrors have no stack, so report the opener's stack once per session.
    const openDatabase = indexedDB.open;
    indexedDB.open = function (name, version, ...rest) {
      const reportedKey = 'mh-improved-reported-other-copy';
      if (`${name}`.startsWith('mh-improved') && undefined !== version && dbVersion !== version && !sessionStorage.getItem(reportedKey)) {
        sessionStorage.setItem(reportedKey, '1');
        Sentry.captureMessage(`Another copy of MouseHunt Improved opened "${name}" at version ${version}`, {
          level: 'warning',
          tags: { 'other-copy.db-version': `${version}` },
          extra: {
            stack: new Error('Opened by').stack,
            extensionScripts: [...document.querySelectorAll('#mousehunt-improved-script')].map((script) => script.src),
          },
        });
      }

      return openDatabase.call(this, name, version, ...rest);
    };
  }

  // If we're updating, do the update before loading the modules.
  const previousVersion = getSetting('mh-improved-version', '0.0.0');
  if (previousVersion !== mhImprovedVersion) {
    const updated = await update(previousVersion, mhImprovedVersion);
    if (!updated) {
      return;
    }
  }

  // Time to load the modules.
  try {
    const categoriesWithModules = getCategoriesWithModules();

    // Start the modules first, so the settings module is listening before its rows are added.
    const modulesLoaded = loadModules(categoriesWithModules);

    // The settings only need the module definitions, so build them while the modules load rather
    // than after, which would leave the page on its loading indicator until the slowest one is done.
    onNavigation(
      async () => {
        for (const module of categoriesWithModules) {
          await addSettingForModule(module);
        }
      },
      {
        page: 'preferences',
        tab: 'mousehunt-improved-settings',
      }
    );

    const moduleErrors = (await modulesLoaded) || [];

    setGlobal('version', mhImprovedVersion);
    setGlobal('loaded', true);

    // Fire the events to signal that the script has been loaded.
    doEvent('mh-improved-loaded', {
      version: mhImprovedVersion,
      modules: getGlobal('modules'),
    });

    doInternalEvent('mh-improved-loaded', {
      version: mhImprovedVersion,
      modules: getGlobal('modules'),
    });

    // Welcome message.
    // eslint-disable-next-line no-console
    console.log(
      `%c🐭️ MouseHunt Improved v${mhImprovedVersion}-${mhImprovedPlatform} has been loaded. Happy Hunting!%c`,
      'color: #a9b4ff; font-weight: 900; font-size: 1.1em',
      'color: inherit; font-weight: inherit; font-size: inherit'
    );

    doEvent('mh-improved-init', mhImprovedVersion);

    // Check for updated data files once everything has loaded, so a slow API
    // never holds up the page. Runs at most once every three hours and only
    // downloads datasets that changed; they're picked up on the next load.
    checkForDataUpdates().catch((error) => {
      debuglog('utils-data', 'Unable to check for updated data files', error);
    });

    pruneMapCaches().catch((error) => {
      debuglog('utils-data', 'Unable to prune old map data', error);
    });

    pruneStorage().catch((error) => {
      debuglog('utils-data', 'Unable to prune expired cache entries', error);
    });

    if (moduleErrors.length > 0) {
      const { module, error } = moduleErrors[0];
      if (error instanceof Error) {
        error.message = `"${module.name || module.id}" module: ${error.message}`;
      }

      showLoadingError(error);
    }
  } catch (error) {
    showLoadingError(error);
  }
};

init(); // eslint-disable-line unicorn/prefer-top-level-await
