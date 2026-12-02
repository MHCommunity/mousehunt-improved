import {
  addEvent,
  addStyles,
  cacheGetNoExpiration,
  cacheSetNoExpiration,
  createPopup,
  dbDeleteOldest,
  dbGet,
  dbGetCount,
  dbGetKeysPage,
  dbSet,
  doRequest,
  escapeHtml,
  getCurrentPage,
  getData,
  getFlag,
  getSetting,
  formatNumber,
  makeElement,
  makeMhButton,
  onJournalEntry,
  onNavigation,
  onRequest,
  processJournalEntries,
  saveSetting,
} from '@utils';

import exportJournalEntries from '../../../data-exporters/exporters/export-journal-entries';

import styles from './styles.css';

const recentMonths = 6;

// How long to wait for the game's last pages before paging the history by ID instead.
const boundaryTimeout = 5000;

// Classes the game adds while a new entry animates in. They shouldn't be saved or replayed.
const transientClasses = new Set(['newEntry', 'animate', 'animated']);

// A few years of steady hunting. Past this, the oldest entries are deleted once the hunter agrees.
const maxEntries = 125_000;

// The hunter's answer to the limit warning, so it's only asked once.
const keepAllSetting = 'better-journal.journal-history-keep-all';
const trimConfirmedSetting = 'better-journal.journal-history-trim-confirmed';

/**
 * Format an entry timestamp as a short date, only showing the year for older entries.
 *
 * @param {number} timestamp The entry timestamp in milliseconds.
 *
 * @return {string} The formatted date.
 */
const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp);
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - recentMonths);

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(date < cutoff ? { year: 'numeric' } : {}),
  });
};

/**
 * Make the markup for the journal entries.
 *
 * @param {Array} entries The journal entries.
 *
 * @return {string} The markup.
 */
const makeEntriesMarkup = (entries) => {
  return entries
    .map((entry) => {
      if (entry.data) {
        entry = entry.data;
      }

      entry = {
        id: entry?.id || 0,
        timestamp: entry?.timestamp || 0,
        date: entry?.date || '0:00',
        location: entry?.location || '',
        text: entry?.text || '',
        type: entry?.type || [],
        image: entry?.image || '',
      };

      if (
        (entry.type.includes('catchsuccess') ||
          entry.type.includes('catchsuccessloot') ||
          entry.type.includes('bonuscatchsuccess') ||
          entry.type.includes('luckycatchsuccess') ||
          entry.type.includes('bonuscatchsuccess')) &&
        !entry.mouse
      ) {
        // get the mouse type by parsing the link for hg.views.MouseView.show
        const mouseLink = entry.text.match(/hg\.views\.MouseView\.show\('([^']+)'\)/);
        if (mouseLink && mouseLink[1]) {
          entry.mouse = mouseLink[1];
        }
      }

      let html = `<div class="${escapeHtml(entry.type.filter((cls) => !transientClasses.has(cls)).join(' '))}" data-entry-id="${escapeHtml(entry.id)}" data-mouse-type="${escapeHtml(entry.mouse || '')}">`;
      if (entry.mouse && miceThumbs.length) {
        const mouseImages = miceThumbsMap ? miceThumbsMap.get(entry.mouse) : miceThumbs.find((mouse) => mouse.type === entry.mouse);
        if (mouseImages) {
          html += `<div class="journalimage"><a onclick="hg.views.MouseView.show('${escapeHtml(entry.mouse)}'); return false;"><img src="${escapeHtml(mouseImages.thumb)}" alt="${escapeHtml(mouseImages.name)}" title="${escapeHtml(mouseImages.name)}" /></a></div>`;
        }
      }

      if (entry.image && !entry.mouse) {
        html += `<div class="journalimage">${entry.image}</div>`;
      }

      const timestamp = entry.timestamp ? formatTimestamp(entry.timestamp) : '';

      html += `<div class="journalbody">
        <div class="journalactions"></div>
        <div class="journalenvdate">
          <div class="journaldate">${escapeHtml(entry.date)} - </div>
          <div class="journalenvironment">${escapeHtml(entry.location)}</div>
          <span class="history-timestamp">${timestamp}</span>
        </div>
        <div class="journaltext">${entry.text}</div>
      </div>
    </div>`;

      return html;
    })
    .join('');
};

/**
 * Render the history entries for a journal page.
 *
 * @param {number} page The page number to render.
 */
const doPageStuff = async (page) => {
  if (page <= defaultPages || page > totalPages) {
    return;
  }

  const journalEntryContainer = document.querySelector('#journalContainer .journalEntries');
  if (!journalEntryContainer) {
    return;
  }

  journalEntryContainer.append(makeElement('div', 'journal-history-loading', 'Loading journal history…'));
  const journalEntriesForPage = await getPageEntries(page);
  journalEntryContainer.querySelector('.journal-history-loading')?.remove();

  // Reading the page found where the game's pages end, so the pager can match the history.
  const pagesBefore = totalPages;
  await doJournalHistory();
  if (totalPages !== pagesBefore && pager?.getCurrentPage() > totalPages) {
    pager.showPage(totalPages);
    return;
  }

  // The page may have changed while the entries were loading.
  if (!journalEntryContainer.isConnected || pager?.getCurrentPage() !== page) {
    return;
  }

  if (!journalEntriesForPage.length) {
    return;
  }

  // The journal page splits entries into two columns, the camp journal doesn't.
  const leftCol = journalEntryContainer.querySelector(':scope > .leftcol');
  const rightCol = journalEntryContainer.querySelector(':scope > .rightcol');
  if (leftCol && rightCol) {
    const half = Math.ceil(journalEntriesForPage.length / 2);
    leftCol.insertAdjacentHTML('beforeend', makeEntriesMarkup(journalEntriesForPage.slice(0, half)));
    rightCol.insertAdjacentHTML('beforeend', makeEntriesMarkup(journalEntriesForPage.slice(half)));
  } else {
    journalEntryContainer.append(makeElement('div', 'journal-history-entries', makeEntriesMarkup(journalEntriesForPage)));
  }

  await processJournalEntries(journalEntryContainer);
};

let boundaryCache = { key: '', boundary: null };

/**
 * Get the key the game boundary is cached under: a new entry shifts every page, and it gets
 * saved too, so the count makes a good key.
 *
 * @param {number} entryCount The number of saved entries.
 *
 * @return {string|null} The key, or null when the journal isn't showing.
 */
const getBoundaryKey = (entryCount) => {
  const container = document.querySelector('#journalContainer');
  if (!container?.dataset.size) {
    return null;
  }

  return `${container.dataset.size}-${container.dataset.owner}-${entryCount}`;
};

/**
 * Find where the game's own pages stop.
 *
 * The game doesn't sort entries strictly by ID: a base or charm entry can come after the
 * catch it was part of. So the newest saved IDs aren't exactly the entries the game shows,
 * and paging by ID alone repeats or skips an entry where the game's pages end. Reading the
 * game's last two pages shows which entries it covered.
 *
 * @return {Promise<Object|null>} The entries the game pushed past its last pages, the lowest ID
 *                                on those pages, and how many saved entries the history pages
 *                                hold, or null if the game's pages couldn't be read.
 */
const getGameBoundary = async () => {
  const container = document.querySelector('#journalContainer');
  const size = container?.dataset.size;
  const owner = container?.dataset.owner;
  const cacheKey = getBoundaryKey(await dbGetCount('journal'));
  if (!cacheKey) {
    return null;
  }

  if (boundaryCache.key === cacheKey) {
    return boundaryCache.boundary;
  }

  const pageIds = async (page) => {
    const data = await doRequest('managers/ajax/pages/journal.php', { page, size, owner });
    const journalPage = data?.journal_page;
    if (!journalPage) {
      return null;
    }

    const markup = [journalPage.entries_string, journalPage.left_column_string, journalPage.right_column_string].join('');
    return [...markup.matchAll(/data-entry-id=['"](\d+)['"]/g)].map((match) => Number(match[1]));
  };

  // The saved entries are enough to page by ID, so don't keep the history waiting on a slow game.
  const deadline = new Promise((resolve) => setTimeout(() => resolve([]), boundaryTimeout));
  const [previousIds, lastIds] = await Promise.race([Promise.all([defaultPages > 1 ? pageIds(defaultPages - 1) : [], pageIds(defaultPages)]), deadline]);
  if (!previousIds || !lastIds?.length) {
    return null;
  }

  const shown = new Set([...previousIds, ...lastIds]);
  const highest = Math.max(...lastIds);

  // An entry on the page before the last can have a lower ID than anything on the last page, so
  // the history starts below the lowest ID on either page.
  const lowest = Math.min(...shown);

  // Saved entries in that ID range that the game held back for a later page come next.
  const inRange = await dbGetKeysPage('journal', 0, perPage * 20, IDBKeyRange.bound(lowest, highest, true, true));
  const pushedBack = inRange.filter((id) => !shown.has(id));
  const olderCount = await dbGetCount('journal', IDBKeyRange.upperBound(lowest, true));

  boundaryCache = { key: cacheKey, boundary: { pushedBack, lowest, historyCount: pushedBack.length + olderCount } };

  return boundaryCache.boundary;
};

/**
 * Read one page of saved entries, newest first. Entry IDs go up over time, so walking
 * the keys backwards gives the newest entries without reading the rest.
 *
 * @param {number} page The page number.
 *
 * @return {Promise<Array>} The entries on that page.
 */
const getPageEntries = async (page) => {
  let ids;

  const boundary = await getGameBoundary();
  if (boundary) {
    const offset = (page - defaultPages - 1) * perPage;
    const { pushedBack, lowest } = boundary;

    ids = pushedBack.slice(offset, offset + perPage);
    if (ids.length < perPage) {
      const olderIds = await dbGetKeysPage('journal', Math.max(0, offset - pushedBack.length), perPage - ids.length, IDBKeyRange.upperBound(lowest, true));
      ids.push(...olderIds);
    }
  } else {
    ids = await dbGetKeysPage('journal', (page - 1) * perPage, perPage);
  }

  // dbGet deletes a record it can't read, so one corrupt entry drops out instead of
  // blanking the page.
  const entries = await Promise.all(ids.map((id) => dbGet('journal', id)));

  return entries.filter(Boolean);
};

/**
 * Delete the oldest entries past the limit.
 *
 * @param {number} limit The number of entries to keep.
 */
const trimEntries = async (limit) => {
  const deleted = await dbDeleteOldest('journal', limit);
  if (!deleted || !pager) {
    return;
  }

  // The journal is open, so shrink the pager to match. Someone on a page that no longer
  // exists goes to the new last page.
  await doJournalHistory();
  if (pager && pager.getCurrentPage() > totalPages) {
    pager.showPage(totalPages);
  }
};

/**
 * Ask before the first trim, so nobody loses entries without warning.
 *
 * @param {number}  count  The number of saved entries.
 * @param {boolean} dryRun Whether to only close the popup when a choice is made, for testing.
 */
const showLimitWarning = (count, dryRun = false) => {
  const popup = createPopup({
    title: 'Journal History is full',
    className: 'mh-improved-journal-history-limit',
    content: `<p>You have ${formatNumber(count)} saved journal entries. Journal History keeps the newest ${formatNumber(maxEntries)}, so the oldest ${formatNumber(count - maxEntries)} will be deleted unless you keep them all.</p>
      <p>To keep a copy, export them first.</p>
      <div class="journal-history-limit-actions">
        <button type="button" class="mousehuntActionButton small journal-history-limit-export"><span>Export journal entries</span></button>
        <button type="button" class="mousehuntActionButton small journal-history-limit-keep"><span>Keep all entries</span></button>
        <button type="button" class="mousehuntActionButton small lightBlue journal-history-limit-trim"><span>Delete the oldest entries</span></button>
      </div>`,
  });

  if (!popup) {
    return;
  }

  const actions = document.querySelector('.mh-improved-journal-history-limit .journal-history-limit-actions');
  actions?.querySelector('.journal-history-limit-export')?.addEventListener('click', async () => {
    popup.hide();

    // Ask again on the next page load rather than tomorrow.
    if (!dryRun) {
      await cacheSetNoExpiration('journal-history-last-pruned', 0);
    }

    exportJournalEntries();
  });

  actions?.querySelector('.journal-history-limit-keep')?.addEventListener('click', () => {
    popup.hide();
    if (!dryRun) {
      saveSetting(keepAllSetting, true);
    }
  });

  actions?.querySelector('.journal-history-limit-trim')?.addEventListener('click', async () => {
    popup.hide();
    if (!dryRun) {
      saveSetting(trimConfirmedSetting, true);
      await trimEntries(maxEntries);
    }
  });
};

/**
 * Delete the oldest entries past the limit, at most once a day.
 *
 * The first time the history goes over the limit, ask first: the hunter can export,
 * keep everything, or delete.
 */
const pruneOldEntries = async () => {
  // With ?flag=test-journal-history-limit, show the warning now with a made-up count. Nothing is
  // saved or deleted.
  if (getFlag('test-journal-history-limit')) {
    showLimitWarning(Math.max(await dbGetCount('journal'), maxEntries + 1234), true);
    return;
  }

  if (getSetting(keepAllSetting, false)) {
    return;
  }

  const dayInMs = 24 * 60 * 60 * 1000;
  const lastPruned = await cacheGetNoExpiration('journal-history-last-pruned', 0);
  if (Date.now() - lastPruned < dayInMs) {
    return;
  }

  await cacheSetNoExpiration('journal-history-last-pruned', Date.now());

  const count = await dbGetCount('journal');
  if (count <= maxEntries) {
    return;
  }

  if (getSetting(trimConfirmedSetting, false)) {
    await trimEntries(maxEntries);
  } else {
    showLimitWarning(count);
  }
};

let lastDate = '';

/**
 * Save a journal entry to the database.
 *
 * @param {Object} model The journal entry model to save.
 */
const saveToDatabase = async (model) => {
  const entry = model.el;
  if (!entry || !entry.classList) {
    return;
  }

  if ('camp' !== getCurrentPage() && 'journal' !== getCurrentPage()) {
    return;
  }

  const entryId = Number.parseInt(entry.getAttribute('data-entry-id'), 10);
  if (!entryId) {
    return;
  }

  if (!model.textEl) {
    return;
  }

  const original = await dbGet('journal', entryId);

  if (original && original.data?.text) {
    return;
  }

  const dateEl = entry.querySelector('.journaldate');

  let date = dateEl ? dateEl.innerText : lastDate;
  lastDate = date;

  date = date.split('-');

  const location = entry.querySelector('.journalenvironment');

  const entryImage = entry.querySelector('.journalimage');

  const journalData = {
    id: entryId,
    timestamp: Date.now(),
    date: date[0] ? date[0].trim() : '0:00',
    location: location ? location.innerText : '',
    text: model.html,
    type: [...model.classes].filter((cls) => !transientClasses.has(cls)),
    mouse: model.mouseType || null,
    image: entryImage ? entryImage.innerHTML : null,
  };

  await dbSet('journal', journalData);
};

const addPageSelector = () => {
  const current = document.querySelector('.pagerView-section.current');
  if (!current) {
    return;
  }

  // if it has the page selector class, it's already been added
  if (current.classList.contains('page-selector')) {
    return;
  }

  current.classList.add('page-selector');

  let isShowing = false;
  current.addEventListener('click', (event) => {
    if (isShowing) {
      if (event.target.classList.contains('page-selector')) {
        const pageSelector = document.querySelector('.journal-history-page-selector');
        if (pageSelector) {
          pageSelector.remove();
        }
      }

      return;
    }

    isShowing = true;

    const target = event.target;
    const pageSelector = makeElement('div', 'journal-history-page-selector');
    const pageInputLabel = makeElement('label', 'page-input-label', 'Go to page:');
    pageInputLabel.htmlFor = 'page-input';
    pageSelector.append(pageInputLabel);

    const pageInput = makeElement('input', 'page-input');
    pageInput.type = 'number';
    pageInput.min = 1;
    pageInput.max = totalPages;

    /**
     * Show the selected page.
     */
    const showPage = () => {
      // Refresh the pager.
      getPager();

      pager.showPage(Number.parseInt(pageInput.value, 10));

      setTimeout(() => {
        pageSelector.remove();
        isShowing = false;
      }, 500);
    };

    pageInput.addEventListener('keydown', (evt) => {
      if ('Enter' === evt.key) {
        evt.preventDefault();
        showPage();
      }
    });

    const pageSubmit = makeMhButton({
      text: 'Go',
      className: 'page-submit',
      callback: showPage,
      appendTo: pageSelector,
    });

    pageSelector.append(pageInput, pageSubmit);
    target.append(pageSelector);

    pageInput.focus();
  });
};

const getPager = () => {
  const journalPageLink = document.querySelector('.pagerView-nextPageLink.pagerView-link');
  if (!journalPageLink) {
    return;
  }

  pager = hg.views.JournalView.getPager(journalPageLink);

  return pager;
};

/**
 * Handle the journal history.
 */
const doJournalHistory = async () => {
  if (!('camp' === getCurrentPage() || 'journal' === getCurrentPage())) {
    return;
  }

  perPage = 'journal' === getCurrentPage() ? 24 : 12;
  defaultPages = 'journal' === getCurrentPage() ? 3 : 6;

  if (!pager) {
    getPager();
  }

  if (!pager || !pager.getTotalItems()) {
    return;
  }

  const entryCount = await dbGetCount('journal');

  // Once a history page has found where the game's pages end, size the pager from the entries
  // the history pages actually show. Until then, count every saved entry.
  const boundary = boundaryCache.key && boundaryCache.key === getBoundaryKey(entryCount) ? boundaryCache.boundary : null;
  totalPages = boundary ? defaultPages + Math.ceil(boundary.historyCount / perPage) : Math.ceil(entryCount / perPage);
  totalPages = totalPages <= defaultPages ? defaultPages : totalPages;
  if (totalPages <= defaultPages) {
    return;
  }

  addPageSelector();

  if (!pager || !pager.setTotalItems) {
    return;
  }

  pager.setTotalItems(totalPages * perPage);
  pager.enable();
  pager.render();
};

/**
 * Wrapper for doPageStuff to use with events.
 */
const doJournalHistoryRequest = async () => {
  doJournalHistory();

  if (!pager) {
    doJournalHistory();
  }

  if (!pager) {
    return;
  }

  if (pager.getCurrentPage() > defaultPages) {
    await doPageStuff(pager.getCurrentPage());
  }
};

/**
 * Delay the journal history handling.
 */
const doDelayedJournalHistory = () => {
  setTimeout(doJournalHistory, 500);
  setTimeout(doJournalHistory, 1000);
};

/**
 * Conditionally handle the journal history based on the current page.
 */
const maybeDoJournalHistory = () => {
  pager = null;

  if ('camp' === getCurrentPage() || 'journal' === getCurrentPage()) {
    doDelayedJournalHistory();
    addEvent('ajax_response', doDelayedJournalHistory, { removeAfterFire: true });
  }
};

let pager;
let totalPages = 0;
let perPage = 12;
let defaultPages = 6;
let miceThumbs = [];
let miceThumbsMap;

/**
 * Initialize the module.
 */
export default async () => {
  addStyles(styles, 'better-journal-journal-history');

  miceThumbs = await getData('mice-thumbnails');
  if (Array.isArray(miceThumbs) && miceThumbs.length) {
    miceThumbsMap = new Map(miceThumbs.map((mouse) => [mouse.type, mouse]));
  }

  doDelayedJournalHistory();
  onRequest('pages/journal.php', doJournalHistoryRequest);
  onNavigation(maybeDoJournalHistory);

  // Pruning is housekeeping, so it waits until the page has settled.
  setTimeout(() => pruneOldEntries().catch(() => {}), 30_000);

  onJournalEntry(saveToDatabase, {
    id: 'better-journal-journal-history-save',
    stage: 'history-save',
  });
};
