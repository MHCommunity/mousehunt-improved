import {
  createPopup,
  dataGet,
  dataSet,
  debuglog,
  doRequest,
  formatNumber,
  getSetting,
  groupItemOptions,
  isModuleEnabled,
  makeMathButtons,
  makeMhButton,
  onModuleToggle,
  onNavigation,
  onRequest,
  saveSetting,
} from '@utils';

import { makeItemPicker } from '../../utils/settings-item-picker';

const MODULE_ID = 'better-gifts';
const ENDPOINT = 'managers/ajax/events/winter_hunt_profile_tree.php';
const LAST_GIFT_SETTING = 'better-gifts.winter-tree-last-gift';
const INACTIVE_AFTER_DAYS = 30;

// Set this to the Gift Opening Ceremony each Great Winter Hunt. The tracker stays off until updated.
const GIFTING_END = Date.parse('2026-12-16T16:00:00Z');

const isTrackerActive = () => Date.now() < GIFTING_END && isModuleEnabled(MODULE_ID);

let eventData = null;
let possibleGifts = [];
let friendsCache = null;
let popup = null;

// Hunters with a present still on its way. Kept outside the send panel, which Cancel removes, so
// closing and reopening it can't wrap and pay for the same present twice.
const pendingSends = new Set();
let errorIdCount = 0;

/**
 * Decode the HTML entities the game leaves in hunter names, like "&#039;".
 *
 * @param {string} name The name from the game.
 *
 * @return {string} The plain name.
 */
const decodeName = (name = '') => new DOMParser().parseFromString(String(name), 'text/html').documentElement.textContent || '';

/**
 * Get the storage key for this hunter and this year's event, so last year's sends don't count
 * and hunters sharing a browser don't see each other's presents.
 *
 * The event runs from December into January, so January belongs to the previous year's event.
 *
 * @return {string} The storage key.
 */
const getEventKey = () => {
  const now = new Date();
  const year = 0 === now.getMonth() ? now.getFullYear() - 1 : now.getFullYear();
  return `better-gifts-winter-tree-${year}-${user.user_id}`;
};

/**
 * Load the stored sent and received presents for this event.
 *
 * @return {Promise<Object>} The event data.
 */
const getEventData = async () => {
  if (!eventData) {
    const stored = await dataGet(getEventKey(), {});
    eventData = {
      sent: stored.sent || {},
      received: stored.received || {},
      checked: stored.checked || {},
      receivedChecked: stored.receivedChecked || null,
      wrapCost: stored.wrapCost || null,
      ceremonyDate: stored.ceremonyDate || null,
      canOpen: stored.canOpen || false,
    };
  }

  return eventData;
};

/**
 * Pull in what another tab saved since this one loaded.
 *
 * Each hunter's sent list goes with whichever tab checked or sent to them last, and everyone
 * who left a present is kept.
 */
const mergeStoredEventData = async () => {
  if (!eventData) {
    return;
  }

  const stored = await dataGet(getEventKey(), {});
  Object.entries(stored.checked || {}).forEach(([snuid, checkedAt]) => {
    if (checkedAt > (eventData.checked[snuid] || 0)) {
      eventData.checked[snuid] = checkedAt;
      if (stored.sent?.[snuid]) {
        eventData.sent[snuid] = stored.sent[snuid];
      } else {
        delete eventData.sent[snuid];
      }
    }
  });

  eventData.received = { ...stored.received, ...eventData.received };
  eventData.receivedChecked = Math.max(eventData.receivedChecked || 0, stored.receivedChecked || 0) || null;
};

/**
 * Save the event data, keeping what other tabs saved.
 */
const saveEventData = async () => {
  if (eventData) {
    await mergeStoredEventData();
    await dataSet(getEventKey(), eventData);
  }
};

/**
 * Get the tree block on the current profile.
 *
 * @return {HTMLElement|null} The tree block.
 */
const getTreeBlock = () => document.querySelector('.winterHuntProfileInteractionView');

/**
 * Remember the event details the profile tree block carries.
 *
 * @param {HTMLElement} block The tree block.
 */
const storeTreeDetails = async (block) => {
  const data = await getEventData();
  const { wrappingGoldCost, giftOpeningCeremonyDate, canOpen } = block.dataset;

  if (wrappingGoldCost) {
    data.wrapCost = Number(String(wrappingGoldCost).replaceAll(/\D/g, '')) || data.wrapCost;
  }

  if (giftOpeningCeremonyDate) {
    data.ceremonyDate = giftOpeningCeremonyDate;
  }

  data.canOpen = 'true' === canOpen || '1' === canOpen;
  await saveEventData();
};

/**
 * Record what we've sent to a hunter, from the game's own sent list.
 *
 * @param {string} snuid     The hunter's snuid.
 * @param {Array}  sentGifts The game's sent_gifts list.
 * @param {string} [name]    The hunter's name, when known.
 */
const recordSentList = async (snuid, sentGifts, name = '') => {
  const data = await getEventData();
  data.checked[snuid] = Date.now();

  if (Array.isArray(sentGifts) && sentGifts.length) {
    data.sent[snuid] = {
      name: name || data.sent[snuid]?.name || '',
      at: data.sent[snuid]?.at || Date.now(),
      items: sentGifts.map((gift) => ({ type: gift.type, name: gift.name, thumb: gift.thumb, quantity: Number(gift.num_sent) || 0 })),
    };
  } else {
    delete data.sent[snuid];
  }

  await saveEventData();
};

/**
 * Record a present we just sent.
 *
 * @param {string} snuid    The recipient's snuid.
 * @param {string} type     The item type.
 * @param {number} quantity The quantity sent.
 * @param {string} [name]   The recipient's name, when known.
 */
const recordSend = async (snuid, type, quantity, name = '') => {
  const data = await getEventData();
  const gift = possibleGifts.find((possible) => possible.type === type);
  const existing = data.sent[snuid] || { name, at: Date.now(), items: [] };

  existing.name = name || existing.name;
  // A hunter can get several presents, so add to the item's total when it's been sent before.
  const sentItem = existing.items.find((item) => (item.type ? item.type === type : item.name === gift?.name));
  if (sentItem) {
    sentItem.quantity += Number(quantity) || 0;
  } else {
    existing.items.push({ type, name: gift?.name || type, thumb: gift?.thumb || '', quantity: Number(quantity) || 0 });
  }

  data.sent[snuid] = existing;
  data.checked[snuid] = Date.now();
  await saveEventData();
};

/**
 * Record who left presents under our tree.
 *
 * @param {Array} gifts The game's received or claimed gifts.
 */
const recordReceived = async (gifts) => {
  if (!Array.isArray(gifts)) {
    return;
  }

  const data = await getEventData();
  data.receivedChecked = Date.now();
  const senders = gifts.flatMap((gift) => (Array.isArray(gift.senders) ? gift.senders : [gift]));

  senders.forEach((sender) => {
    if (sender?.snuid) {
      data.received[sender.snuid] = {
        name: decodeName(sender.from || sender.name) || data.received[sender.snuid]?.name || '',
        thumb: sender.sender_thumb || data.received[sender.snuid]?.thumb || '',
      };
    }
  });

  await saveEventData();
};

/**
 * Keep the stored data in step with the game's own tree requests.
 *
 * @param {Object} response The response.
 * @param {Object} request  The request data.
 */
const onTreeRequest = async (response, request) => {
  switch (request?.action) {
    case 'get_possible_gifts': {
      if (Array.isArray(response.possible_gifts?.standard)) {
        possibleGifts = response.possible_gifts.standard;
      }

      const block = getTreeBlock();
      const name = block?.dataset.owner === request.recipient ? decodeName(block.dataset.ownerName) : '';
      await recordSentList(request.recipient, response.possible_gifts?.sent_gifts, name);
      break;
    }
    case 'send_standard_gift': {
      const block = getTreeBlock();
      const name = block?.dataset.owner === request.recipient ? decodeName(block.dataset.ownerName) : '';
      await recordSend(request.recipient, request.gift_type, request.send_quantity, name);
      break;
    }
    case 'get_received_gifts':
      await recordReceived(response.received_gifts);
      break;
    case 'open_all_gifts':
      await recordReceived(response.claimed_gifts);
      break;
    default:
      return;
  }

  decorateProfile();
};

/**
 * Post an action to the tree endpoint.
 *
 * @param {Object} params The request params.
 *
 * @return {Promise<Object|false>} The response.
 */
const treeRequest = async (params) => {
  if (!isTrackerActive()) {
    return false;
  }

  const response = await doRequest(ENDPOINT, params, true);
  if (!response || 'object' !== typeof response) {
    return false;
  }

  return response;
};

/**
 * Get friends and teammates, with the fields the dashboard needs.
 *
 * @return {Promise<Array|null>} The hunters, or null if the game couldn't load them.
 */
const getFriendsAndTeam = async () => {
  if (friendsCache) {
    return friendsCache;
  }

  if (!hg?.utils?.User?.getFriendsAndTeamMembers) {
    return null;
  }

  const hunters = await new Promise((resolve) => {
    hg.utils.User.getFriendsAndTeamMembers(['snuid', 'name', 'profile_pic', 'last_active_date'], resolve, () => resolve(null));
  });

  // Only a successful lookup is kept, so a failed one is tried again next time.
  if (!Array.isArray(hunters)) {
    return null;
  }

  friendsCache = hunters
    .filter(Boolean)
    .map((hunter) => ({
      snuid: String(hunter.sn_user_id || hunter.snuid || ''),
      name: decodeName(hunter.name),
      thumb: hunter.profile_pic || '',
      lastActive: hunter.last_active_date ? new Date(String(hunter.last_active_date).replace(' ', 'T')).getTime() : null,
    }))
    .filter((hunter) => hunter.snuid && hunter.snuid !== String(user.sn_user_id));

  return friendsCache;
};

/**
 * Whether a hunter hasn't been on for a month.
 *
 * @param {Object} hunter The hunter.
 *
 * @return {boolean} Whether they're inactive.
 */
const isInactive = (hunter) => Number.isFinite(hunter.lastActive) && Date.now() - hunter.lastActive > INACTIVE_AFTER_DAYS * 24 * 60 * 60 * 1000;

/**
 * Describe what was sent, like "5 × SUPER|brie+".
 *
 * @param {Array} items The sent items.
 *
 * @return {string} The description.
 */
const describeSent = (items = []) => items.map((item) => `${formatNumber(item.quantity)} × ${item.name}`).join(', ');

/**
 * Make an element with text content.
 *
 * @param {string}      tag       The tag.
 * @param {string}      className The class name.
 * @param {string}      text      The text.
 * @param {HTMLElement} appendTo  The parent.
 *
 * @return {HTMLElement} The element.
 */
const el = (tag, className = '', text = '', appendTo = null) => {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }

  if (text) {
    element.textContent = text;
  }

  if (appendTo) {
    appendTo.append(element);
  }

  return element;
};

/**
 * Make a game-style button that's a real button, so it can be reached with Tab.
 *
 * @param {Object} options The makeMhButton options.
 *
 * @return {HTMLElement} The button.
 */
const makeButton = (options) => {
  const button = makeMhButton({ ...options, element: 'button' });
  button.type = 'button';
  return button;
};

/**
 * Add our status and dashboard button to a profile's tree block.
 */
const decorateProfile = async () => {
  if (!isTrackerActive()) {
    return;
  }

  const block = getTreeBlock();
  if (!block) {
    return;
  }

  await storeTreeDetails(block);
  const data = await getEventData();
  if (!isTrackerActive()) {
    return;
  }

  block.querySelector('.mh-winter-tree-status')?.remove();

  const status = el('div', 'mh-winter-tree-status');
  const owner = String(block.dataset.owner || '');
  const isOwn = !owner || owner === String(user.sn_user_id);

  if (!isOwn) {
    const sent = data.sent[owner];
    const received = data.received[owner];
    const lines = el('div', 'mh-winter-tree-status-lines', '', status);

    if (sent) {
      el('div', 'mh-winter-tree-status-sent', `You left ${describeSent(sent.items)}`, lines);
    } else if (data.checked[owner]) {
      el('div', 'mh-winter-tree-status-unsent', "You haven't left a present yet", lines);
    }

    if (received) {
      el('div', 'mh-winter-tree-status-received', sent ? 'They left you a present too' : 'They left you a present', lines);
    }
  }

  makeButton({
    text: 'Who to gift',
    className: 'mh-winter-tree-open',
    size: 'small',
    appendTo: status,
    callback: (event) => {
      event.preventDefault();
      showDashboard();
    },
  });

  block.append(status);
};

/**
 * Build one hunter row.
 *
 * @param {Object}   hunter    The hunter.
 * @param {Object}   data      The event data.
 * @param {Function} [onSend]  Called to send this hunter a present.
 * @param {Function} [onCheck] Called to ask the game what we've sent this hunter.
 *
 * @return {HTMLElement} The row.
 */
const makeRow = (hunter, data, onSend, onCheck) => {
  const row = el('div', 'mh-winter-tree-row');
  row.dataset.snuid = hunter.snuid;

  const image = el('div', 'mh-winter-tree-row-image', '', row);
  if (hunter.thumb) {
    image.style.backgroundImage = `url(${JSON.stringify(hunter.thumb)})`;
  }

  const details = el('div', 'mh-winter-tree-row-details', '', row);
  const link = el('a', 'mh-winter-tree-row-name', hunter.name || hunter.snuid, details);
  link.href = `https://www.mousehuntgame.com/profile.php?snuid=${encodeURIComponent(hunter.snuid)}`;
  link.addEventListener('click', (event) => {
    if (hg?.utils?.PageUtil?.showHunterProfile) {
      event.preventDefault();
      popup?.hide?.();
      hg.utils.PageUtil.showHunterProfile(hunter.snuid);
    }
  });

  const sent = data.sent[hunter.snuid];
  const meta = [];
  if (sent) {
    meta.push(describeSent(sent.items));
  }

  if (data.received[hunter.snuid]) {
    meta.push('Left you a present');
  }

  if (isInactive(hunter)) {
    meta.push('Not active this month');
  }

  if (meta.length) {
    el('div', 'mh-winter-tree-row-meta', meta.join(' · '), details);
  }

  if (onCheck) {
    const checkButton = makeButton({ text: 'Check', size: 'small', className: 'lightBlue mh-winter-tree-check', appendTo: row });
    checkButton.addEventListener('click', (event) => {
      event.preventDefault();
      onCheck(hunter, row, checkButton);
    });
  }

  if (onSend) {
    const button = makeButton({ text: 'Send', size: 'small', className: `mh-winter-tree-send${pendingSends.has(hunter.snuid) ? ' disabled' : ''}`, appendTo: row });
    button.addEventListener('click', (event) => {
      event.preventDefault();
      onSend(hunter, row, button);
    });
  }

  return row;
};

/**
 * Get the presents we can send, asking the game about a hunter (which also says what they've had from us).
 *
 * @param {Object} hunter The hunter.
 *
 * @return {Promise<boolean>} Whether the game answered.
 */
const loadPossibleGifts = async (hunter) => {
  const response = await treeRequest({ action: 'get_possible_gifts', recipient: hunter.snuid });
  if (!response?.possible_gifts) {
    return false;
  }

  if (Array.isArray(response.possible_gifts.standard)) {
    possibleGifts = response.possible_gifts.standard;
  }

  await recordSentList(hunter.snuid, response.possible_gifts.sent_gifts, hunter.name);
  return true;
};

/**
 * Get how many of an item we've sent a hunter, as far as we know.
 *
 * @param {Object} data  The event data.
 * @param {string} snuid The hunter's snuid.
 * @param {Object} gift  The item, with its type and name.
 *
 * @return {number} The quantity sent.
 */
const getSentQuantity = (data, snuid, gift) => data.sent[snuid]?.items?.find((item) => (item.type ? item.type === gift.type : item.name === gift.name))?.quantity || 0;

/**
 * Add a Cancel button to a send panel.
 *
 * @param {HTMLElement} appendTo The element to add it to.
 * @param {Function}    onCancel Called to close the panel.
 *
 * @return {HTMLElement} The button.
 */
const makeCancelButton = (appendTo, onCancel) =>
  makeButton({
    text: 'Cancel',
    size: 'small',
    className: 'lightBlue mh-winter-tree-send-cancel',
    appendTo,
    callback: (event) => {
      event.preventDefault();
      onCancel();
    },
  });

/**
 * Build the send panel that opens under a hunter's row.
 *
 * @param {Object}   args          The arguments.
 * @param {Object}   args.hunter   The hunter.
 * @param {Object}   args.data     The event data.
 * @param {Function} args.onSent   Called after a successful send.
 * @param {Function} args.onCancel Called to close the panel.
 *
 * @return {Promise<HTMLElement>} The panel.
 */
const makeSendPanel = async ({ hunter, data, onSent, onCancel }) => {
  const panel = el('div', 'mh-winter-tree-send-panel');
  const lastGift = getSetting(LAST_GIFT_SETTING, {});

  const giftable = possibleGifts.filter((gift) => Number(gift.quantity) > 0);
  if (!giftable.length) {
    panel.classList.add('is-message');
    el('div', 'mh-winter-tree-send-empty', "You don't have anything to wrap.", panel);
    makeCancelButton(el('div', 'mh-winter-tree-send-actions', '', panel), onCancel);
    return panel;
  }

  let type = giftable.some((gift) => gift.type === lastGift.type) ? lastGift.type : giftable[0].type;
  const getGift = () => giftable.find((gift) => gift.type === type);

  const options = await groupItemOptions(giftable.map((gift) => ({ name: decodeName(gift.name), value: gift.type, image: gift.thumb, note: formatNumber(gift.quantity) })));

  const presentField = el('div', 'mh-winter-tree-send-field', '', panel);
  el('span', 'mh-winter-tree-send-label', 'Present', presentField);

  const quantityField = el('div', 'mh-winter-tree-send-field', '', panel);
  el('span', 'mh-winter-tree-send-label', 'Quantity', quantityField);

  const quantityInput = el('input', 'mh-winter-tree-quantity', '', quantityField);
  quantityInput.type = 'number';
  quantityInput.min = '1';
  quantityInput.value = String(Math.min(lastGift.quantity || 1, Number(getGift().quantity)));
  quantityInput.setAttribute('aria-label', 'Quantity');

  const mathButtons = el('div', 'mh-winter-tree-math', '', quantityField);
  const addMathButtons = () => {
    mathButtons.replaceChildren();
    makeMathButtons([1, 5, 10, 50, 100], { appendTo: mathButtons, input: quantityInput, maxQty: Number(getGift().quantity), classNames: ['tiny'] });
  };

  const picker = makeItemPicker({
    options,
    value: type,
    placeholder: 'Search presents…',
    onChange: (value) => {
      type = value;
      const max = Number(getGift().quantity);
      if (Number(quantityInput.value) > max) {
        quantityInput.value = String(max);
      }

      addMathButtons();
    },
  });
  presentField.append(picker);
  addMathButtons();

  const actions = el('div', 'mh-winter-tree-send-actions', '', panel);
  const cost = data.wrapCost ? ` (${formatNumber(data.wrapCost)} gold)` : '';
  const sendButton = makeButton({ text: `Wrap and send${cost}`, size: 'small', className: 'mh-winter-tree-send-confirm', appendTo: actions });
  makeCancelButton(actions, onCancel);

  // Read out when it changes, and tied to the quantity it's usually about.
  const error = el('div', 'mh-winter-tree-send-error', '', panel);
  error.id = `mh-winter-tree-send-error-${++errorIdCount}`;
  error.setAttribute('role', 'status');
  quantityInput.setAttribute('aria-describedby', error.id);

  sendButton.addEventListener('click', async (event) => {
    event.preventDefault();
    if (sendButton.classList.contains('disabled') || pendingSends.has(hunter.snuid)) {
      return;
    }

    if (!isTrackerActive()) {
      return;
    }

    const gift = getGift();
    const typed = quantityInput.value.trim();
    const quantity = /^\d+$/.test(typed) ? Number(typed) : 0;
    if (!gift || quantity < 1 || quantity > Number(gift.quantity)) {
      quantityInput.classList.add('error');
      error.textContent = `Pick between 1 and ${formatNumber(gift?.quantity)}.`;
      return;
    }

    quantityInput.classList.remove('error');
    error.textContent = '';
    sendButton.classList.add('disabled');
    saveSetting(LAST_GIFT_SETTING, { type: gift.type, quantity });

    const sentBefore = getSentQuantity(data, hunter.snuid, gift);
    pendingSends.add(hunter.snuid);
    let response;
    try {
      response = await treeRequest({ action: 'send_standard_gift', gift_type: gift.type, recipient: hunter.snuid, send_quantity: quantity });

      // With no answer, the present may still have gone, so check their sent list before
      // letting the hunter pay for it again.
      if (!response) {
        error.textContent = 'Checking whether that present was sent…';
        if (!(await loadPossibleGifts(hunter))) {
          error.textContent = "Couldn't tell whether that present was sent. Press Cancel, then Send to check again.";
          return;
        }

        if (getSentQuantity(data, hunter.snuid, gift) > sentBefore) {
          onSent();
          return;
        }
      }
    } finally {
      pendingSends.delete(hunter.snuid);
      // A row redrawn while the present was on its way had its Send button turned off.
      document.querySelector(`.mh-winter-tree-row[data-snuid="${CSS.escape(hunter.snuid)}"]:not(.is-open) .mh-winter-tree-send.disabled`)?.classList.remove('disabled');
    }

    if (!response?.success) {
      sendButton.classList.remove('disabled');
      error.textContent = "Couldn't send that present. Try again, or send it from their profile.";
      return;
    }

    // Same as the game's own send, so the HUD picks up the gold and inventory changes.
    window.eventRegistry?.doEvent?.('ajax_response', response);

    gift.quantity = Number(gift.quantity) - quantity;
    await recordSend(hunter.snuid, gift.type, quantity, hunter.name);
    onSent();
  });

  return panel;
};

/**
 * Show the dashboard popup.
 */
const showDashboard = async () => {
  const data = await getEventData();
  await mergeStoredEventData();
  const friends = await getFriendsAndTeam();
  if (!isTrackerActive()) {
    return;
  }

  const hunters = friends || [];
  // People who gifted us but aren't friends or teammates still belong on the send back list.
  const known = new Set(hunters.map((hunter) => hunter.snuid));
  const everyone = [
    ...hunters,
    ...Object.entries(data.received)
      .filter(([snuid]) => !known.has(snuid))
      .map(([snuid, sender]) => ({ snuid, name: sender.name, thumb: sender.thumb, lastActive: null })),
  ].sort((a, b) => a.name.localeCompare(b.name));

  popup = createPopup({ title: 'Winter tree presents', content: '<div class="mh-winter-tree"></div>', className: 'mh-winter-tree-popup', show: true });
  const root = document.querySelector('.mh-winter-tree-popup .mh-winter-tree');
  if (!root) {
    return;
  }

  let activeTab = Object.keys(data.received).some((snuid) => !data.sent[snuid]) ? 'owed' : 'unsent';
  let showInactive = false;
  let openSnuid = null;

  const header = el('div', 'mh-winter-tree-header', '', root);
  const tabs = el('div', 'mh-winter-tree-tabs', '', root);
  const list = el('div', 'mh-winter-tree-list', '', root);

  /**
   * Open the send panel under a hunter's row, closing any other.
   *
   * @param {Object}      hunter The hunter.
   * @param {HTMLElement} row    Their row.
   * @param {HTMLElement} button The send button.
   */
  const openSend = async (hunter, row, button) => {
    if (pendingSends.has(hunter.snuid)) {
      return;
    }

    list.querySelectorAll('.mh-winter-tree-send-panel').forEach((panel) => panel.remove());
    list.querySelectorAll('.mh-winter-tree-row.is-open').forEach((openRow) => openRow.classList.remove('is-open'));

    if (openSnuid === hunter.snuid) {
      openSnuid = null;
      return;
    }

    openSnuid = hunter.snuid;
    row.classList.add('is-open');
    button.classList.add('disabled');

    // Asking about this hunter refreshes what we can send and catches presents sent from elsewhere.
    const loaded = await loadPossibleGifts(hunter);
    button.classList.remove('disabled');
    if (openSnuid !== hunter.snuid) {
      return;
    }

    let panel;
    const onCancel = () => {
      openSnuid = null;
      panel.remove();
      row.classList.remove('is-open');
      button.focus();
    };

    if (loaded) {
      panel = await makeSendPanel({
        hunter,
        data,
        onSent: () => {
          // A hunter we've sent to moves to the Gifted tab, so carry on from the row after theirs.
          const next = row.nextElementSibling?.closest('.mh-winter-tree-row')?.dataset.snuid;
          openSnuid = null;
          render();
          focusRow(hunter.snuid, next);
        },
        onCancel,
      });
    } else {
      // Without an answer, what's in the picker could be out of date, so don't offer it.
      panel = el('div', 'mh-winter-tree-send-panel is-message');
      el('div', 'mh-winter-tree-send-error', "Couldn't load your presents.", panel);
      const actions = el('div', 'mh-winter-tree-send-actions', '', panel);
      makeButton({
        text: 'Try again',
        size: 'small',
        className: 'mh-winter-tree-send-retry',
        appendTo: actions,
        callback: (event) => {
          event.preventDefault();
          openSnuid = null;
          openSend(hunter, row, button);
        },
      });
      makeCancelButton(actions, onCancel);
    }

    if (openSnuid === hunter.snuid) {
      row.append(panel);
      panel.querySelector('.mhui-item-picker-trigger, .mh-winter-tree-send-retry, .mh-winter-tree-send-cancel')?.focus();
    }
  };

  /**
   * Move focus to a hunter's row after the list is redrawn, or the next one if theirs moved to
   * another tab, or the active tab if neither is showing.
   *
   * @param {string}      snuid The hunter's ID.
   * @param {string|null} next  The ID of the hunter whose row came after theirs.
   */
  const focusRow = (snuid, next) => {
    const buttons = [snuid, next]
      .filter(Boolean)
      .map((id) => list.querySelector(`.mh-winter-tree-row[data-snuid="${CSS.escape(id)}"]`)?.querySelector('.mh-winter-tree-send, .mh-winter-tree-check'));
    (buttons.find(Boolean) || tabs.querySelector('[aria-pressed="true"]'))?.focus();
  };

  /**
   * Ask the game what we've sent one hunter, which catches presents sent from elsewhere.
   *
   * @param {Object}      hunter The hunter.
   * @param {HTMLElement} row    Their row.
   * @param {HTMLElement} button The check button.
   */
  const checkHunter = async (hunter, row, button) => {
    if (button.classList.contains('disabled')) {
      return;
    }

    const label = button.querySelector('span');
    button.classList.add('disabled');
    label.textContent = 'Checking…';
    row.querySelector('.mh-winter-tree-row-error')?.remove();

    const checked = await loadPossibleGifts(hunter);
    if (!document.contains(root)) {
      return;
    }

    if (!checked) {
      button.classList.remove('disabled');
      label.textContent = 'Check';
      el('div', 'mh-winter-tree-row-error', "Couldn't check. Try again.", row.querySelector('.mh-winter-tree-row-details'));
      return;
    }

    // A hunter we've sent to moves to the Gifted tab, so their row may be gone after this.
    openSnuid = null;
    render();
    const newButton = list.querySelector(`.mh-winter-tree-row[data-snuid="${CSS.escape(hunter.snuid)}"] .mh-winter-tree-check`);
    if (newButton) {
      newButton.querySelector('span').textContent = 'Checked';
      newButton.focus();
    } else {
      tabs.querySelector('[aria-pressed="true"]')?.focus();
    }
  };

  /**
   * Render the header, tabs and list.
   */
  const render = () => {
    const owed = everyone.filter((hunter) => data.received[hunter.snuid] && !data.sent[hunter.snuid]);
    const unsent = everyone.filter((hunter) => !data.sent[hunter.snuid]);
    const sent = everyone.filter((hunter) => data.sent[hunter.snuid]);
    const unsentActive = unsent.filter((hunter) => !isInactive(hunter));

    header.replaceChildren();
    if (data.canOpen) {
      el('div', 'mh-winter-tree-closed', "The Gift Opening Ceremony has started, so presents can't be left under trees any more.", header);
    } else if (data.ceremonyDate) {
      el('div', 'mh-winter-tree-deadline', `Leave presents before the Gift Opening Ceremony: ${data.ceremonyDate}, 4:00 PM UTC.`, header);
    }

    tabs.replaceChildren();
    [
      { id: 'owed', label: `Send back (${owed.length})` },
      { id: 'unsent', label: `Not gifted (${showInactive ? unsent.length : unsentActive.length})` },
      { id: 'sent', label: `Gifted (${sent.length})` },
    ].forEach((tab) => {
      const isActive = tab.id === activeTab;
      const tabButton = el('button', `mh-winter-tree-tab${isActive ? ' active' : ''}`, tab.label, tabs);
      tabButton.type = 'button';
      tabButton.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      tabButton.addEventListener('click', () => {
        activeTab = tab.id;
        openSnuid = null;
        render();
        tabs.querySelector('[aria-pressed="true"]')?.focus();
      });
    });

    let rows = { owed, unsent, sent }[activeTab];
    if ('unsent' === activeTab && !showInactive) {
      rows = unsentActive;
    }

    list.replaceChildren();
    if (!rows.length) {
      const empty = {
        owed: data.receivedChecked ? 'Nobody is waiting on a present from you.' : "Open the tree on your own profile to see who's left you presents.",
        unsent: friends ? "You've left a present for everyone." : "Couldn't load your friends and teammates. Close this and open it again to retry.",
        sent: "You haven't left any presents yet.",
      }[activeTab];
      el('div', 'mh-winter-tree-empty', empty, list);
    }

    const canSend = !data.canOpen;
    rows.forEach((hunter) => list.append(makeRow(hunter, data, canSend ? openSend : null, canSend ? checkHunter : null)));

    if ('unsent' === activeTab) {
      const hiddenCount = unsent.length - unsentActive.length;
      if (hiddenCount || showInactive) {
        const toggle = el('button', 'mh-winter-tree-inactive-toggle', showInactive ? 'Hide inactive hunters' : `Show ${hiddenCount} inactive hunters`, list);
        toggle.type = 'button';
        toggle.addEventListener('click', () => {
          showInactive = !showInactive;
          render();
        });
      }
    }
  };

  render();
};

/**
 * Remove the tracker without closing another dialog that has since replaced it.
 */
const hideTracker = () => {
  if (document.querySelector('.mh-winter-tree-popup')) {
    popup?.hide?.();
  }

  popup = null;
  document.querySelectorAll('.mh-winter-tree-status').forEach((element) => element.remove());
};

/**
 * Close the tracker in tabs left open through the ceremony.
 */
const scheduleCutoff = () => {
  const remaining = GIFTING_END - Date.now();
  if (remaining > 0) {
    // Browser timers overflow beyond about 25 days.
    setTimeout(scheduleCutoff, Math.min(remaining, 2_147_483_647));
  } else {
    hideTracker();
  }
};

/**
 * Add the tree tracker to profiles.
 */
const winterTree = () => {
  if (!isTrackerActive()) {
    return;
  }

  scheduleCutoff();

  onRequest('events/winter_hunt_profile_tree.php', (response, request) => {
    if (isTrackerActive()) {
      onTreeRequest(response, request).catch((error) => debuglog('better-gifts', 'Winter tree tracking failed', error));
    }
  });

  onNavigation(() => setTimeout(decorateProfile, 250), { page: 'hunterprofile' });

  onModuleToggle(MODULE_ID, { enable: decorateProfile, disable: hideTracker });
};

export default winterTree;
