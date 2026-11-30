import {
  createPopup,
  dataGet,
  dataSet,
  debuglog,
  doRequest,
  getData,
  getFlag,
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
const SCAN_DELAY = 750;

let eventData = null;
let possibleGifts = [];
let friendsCache = null;
let scanning = false;
let popup = null;

// With ?flag=winter-tree-preview, the tracker runs on made-up data and never contacts the tree endpoint.
const isPreview = () => getFlag('winter-tree-preview');

let previewGifts = [];
let previewLastGift = {};

/**
 * Make a made-up inventory of givable items for the preview.
 *
 * @return {Promise<Array>} The preview presents.
 */
const getPreviewGifts = async () => {
  if (previewGifts.length) {
    return previewGifts;
  }

  const items = await getData('items');
  const perClass = {};
  previewGifts = (Array.isArray(items) ? items : [])
    .filter((item) => item.is_givable && ['bait', 'trinket', 'crafting_item', 'potion', 'convertible', 'stat'].includes(item.classification))
    .filter((item) => {
      perClass[item.classification] = (perClass[item.classification] || 0) + 1;
      return perClass[item.classification] <= 8;
    })
    .map((item, index) => ({ type: item.type, name: item.name, thumb: item.images?.thumbnail || item.thumbnail || '', quantity: ((index * 37) % 500) + 3 }));

  return previewGifts;
};

/**
 * Decode the HTML entities the game leaves in hunter names, like "&#039;".
 *
 * @param {string} name The name from the game.
 *
 * @return {string} The plain name.
 */
const decodeName = (name = '') => new DOMParser().parseFromString(String(name), 'text/html').documentElement.textContent || '';

/**
 * Get the storage key for this year's event, so last year's sends don't count.
 *
 * The event runs from December into January, so January belongs to the previous year's event.
 *
 * @return {string} The storage key.
 */
const getEventKey = () => {
  const now = new Date();
  const year = 0 === now.getMonth() ? now.getFullYear() - 1 : now.getFullYear();
  return `better-gifts-winter-tree-${year}`;
};

/**
 * Load the stored sent and received presents for this event.
 *
 * @return {Promise<Object>} The event data.
 */
const getEventData = async () => {
  if (!eventData && isPreview()) {
    eventData = { sent: {}, received: {}, checked: {}, wrapCost: 1000, ceremonyDate: 'Thursday, December 24', canOpen: false, isPreview: true };
  }

  if (!eventData) {
    const stored = await dataGet(getEventKey(), {});
    eventData = {
      sent: stored.sent || {},
      received: stored.received || {},
      checked: stored.checked || {},
      wrapCost: stored.wrapCost || null,
      ceremonyDate: stored.ceremonyDate || null,
      canOpen: stored.canOpen || false,
    };
  }

  return eventData;
};

/**
 * Save the event data.
 */
const saveEventData = async () => {
  if (eventData && !eventData.isPreview) {
    await dataSet(getEventKey(), eventData);
  }
};

/**
 * Get the tree block on the current profile.
 *
 * @return {HTMLElement|null} The tree block.
 */
const getTreeBlock = () => {
  const block = document.querySelector('.winterHuntProfileInteractionView');
  if (block || !isPreview()) {
    return block;
  }

  // The preview stands in for the tree when the profile doesn't have one.
  const wrapper = document.querySelector('.hunterInfoView-wrapper');
  if (!wrapper) {
    return null;
  }

  let stand = wrapper.querySelector('.mh-winter-tree-preview-tree');
  if (!stand) {
    stand = el('div', 'mh-winter-tree-preview-tree', 'Winter tree preview');
    wrapper.prepend(stand);
  }

  const owner = hg?.utils?.PageUtil?.getQueryParams?.()?.snuid || user.sn_user_id;
  stand.dataset.owner = String(owner);
  stand.dataset.ownerName = document.querySelector('.hunterInfoView-hunterId-name, .hunterInfoView-idCardBlock-name')?.textContent?.trim() || '';
  return stand;
};

/**
 * Fill the preview with a plausible mix of sent and received presents.
 *
 * @param {Object} data    The preview event data.
 * @param {Array}  hunters The friends and teammates.
 */
const seedPreview = async (data, hunters) => {
  if (data.seeded) {
    return;
  }

  data.seeded = true;
  const gifts = await getPreviewGifts();
  hunters.forEach((hunter, index) => {
    if (0 === index % 7) {
      data.sent[hunter.snuid] = { name: hunter.name, at: Date.now(), items: gifts.length ? [{ ...gifts[index % gifts.length], quantity: 5 }] : [] };
    }

    if (0 === index % 5) {
      data.received[hunter.snuid] = { name: hunter.name, thumb: hunter.thumb };
    }
  });
};

/**
 * Remember the event details the profile tree block carries.
 *
 * @param {HTMLElement} block The tree block.
 */
const storeTreeDetails = async (block) => {
  const data = await getEventData();
  if (data.isPreview) {
    return;
  }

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
  if (isPreview()) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if ('get_possible_gifts' === params.action) {
      const sent = eventData?.sent[params.recipient]?.items || [];
      return {
        success: 1,
        possible_gifts: { standard: await getPreviewGifts(), sent_gifts: sent.map((item) => ({ ...item, num_sent: item.quantity })) },
      };
    }

    return { success: 1 };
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
 * @return {Promise<Array>} The hunters.
 */
const getFriendsAndTeam = async () => {
  if (friendsCache) {
    return friendsCache;
  }

  if (!hg?.utils?.User?.getFriendsAndTeamMembers) {
    return [];
  }

  const hunters = await new Promise((resolve) => {
    hg.utils.User.getFriendsAndTeamMembers(['snuid', 'name', 'profile_pic', 'last_active_date'], resolve, () => resolve([]));
  });

  friendsCache = (Array.isArray(hunters) ? hunters : [])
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
const describeSent = (items = []) => items.map((item) => `${item.quantity.toLocaleString()} × ${item.name}`).join(', ');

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
 * Add our status and dashboard button to a profile's tree block.
 */
const decorateProfile = async () => {
  if (!isModuleEnabled(MODULE_ID)) {
    return;
  }

  const block = getTreeBlock();
  if (!block) {
    return;
  }

  await storeTreeDetails(block);
  const data = await getEventData();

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
      el('div', 'mh-winter-tree-status-unsent', 'You haven’t left a present yet', lines);
    }

    if (received) {
      el('div', 'mh-winter-tree-status-received', sent ? 'They left you a present too' : 'They left you a present', lines);
    }
  }

  makeMhButton({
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
 * @param {Object}   hunter   The hunter.
 * @param {Object}   data     The event data.
 * @param {Function} onSend   Called to send this hunter a present.
 *
 * @return {HTMLElement} The row.
 */
const makeRow = (hunter, data, onSend) => {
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

  if (onSend) {
    const button = makeMhButton({ text: 'Send', size: 'small', className: 'mh-winter-tree-send', appendTo: row });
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
 * @return {Promise<boolean>} Whether we've already sent them a present.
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
  return Boolean(response.possible_gifts.sent_gifts?.length);
};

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
  const lastGift = data.isPreview ? previewLastGift : getSetting(LAST_GIFT_SETTING, {});

  const giftable = possibleGifts.filter((gift) => Number(gift.quantity) > 0);
  if (!giftable.length) {
    el('div', 'mh-winter-tree-send-empty', 'You don’t have anything to wrap.', panel);
    return panel;
  }

  let type = giftable.some((gift) => gift.type === lastGift.type) ? lastGift.type : giftable[0].type;
  const getGift = () => giftable.find((gift) => gift.type === type);

  const options = await groupItemOptions(
    giftable.map((gift) => ({ name: decodeName(gift.name), value: gift.type, image: gift.thumb, note: Number(gift.quantity).toLocaleString() }))
  );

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
  const cost = data.wrapCost ? ` (${data.wrapCost.toLocaleString()} gold)` : '';
  const sendButton = makeMhButton({ text: `Wrap and send${cost}`, size: 'small', className: 'mh-winter-tree-send-confirm', appendTo: actions });
  makeMhButton({
    text: 'Cancel',
    size: 'small',
    className: 'lightBlue mh-winter-tree-send-cancel',
    appendTo: actions,
    callback: (event) => {
      event.preventDefault();
      onCancel();
    },
  });

  const error = el('div', 'mh-winter-tree-send-error', '', panel);

  sendButton.addEventListener('click', async (event) => {
    event.preventDefault();
    if (sendButton.classList.contains('disabled')) {
      return;
    }

    const gift = getGift();
    const quantity = Number.parseInt(quantityInput.value, 10);
    if (!gift || !quantity || quantity < 1 || quantity > Number(gift.quantity)) {
      quantityInput.classList.add('error');
      error.textContent = `Pick between 1 and ${Number(gift?.quantity || 0).toLocaleString()}.`;
      return;
    }

    quantityInput.classList.remove('error');
    error.textContent = '';
    sendButton.classList.add('disabled');
    if (data.isPreview) {
      previewLastGift = { type: gift.type, quantity };
    } else {
      saveSetting(LAST_GIFT_SETTING, { type: gift.type, quantity });
    }

    const response = await treeRequest({ action: 'send_standard_gift', gift_type: gift.type, recipient: hunter.snuid, send_quantity: quantity });
    if (!response?.success) {
      sendButton.classList.remove('disabled');
      error.textContent = 'Couldn’t send that present. Try again, or send it from their profile.';
      return;
    }

    // Same as the game's own send, so the HUD picks up the gold and inventory changes.
    if (!data.isPreview) {
      window.eventRegistry?.doEvent?.('ajax_response', response);
    }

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
  const hunters = await getFriendsAndTeam();
  if (data.isPreview) {
    await seedPreview(data, hunters);
  }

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
  const footer = el('div', 'mh-winter-tree-footer', '', root);

  /**
   * Open the send panel under a hunter's row, closing any other.
   *
   * @param {Object}      hunter The hunter.
   * @param {HTMLElement} row    Their row.
   * @param {HTMLElement} button The send button.
   */
  const openSend = async (hunter, row, button) => {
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
    await loadPossibleGifts(hunter);
    button.classList.remove('disabled');
    if (openSnuid !== hunter.snuid) {
      return;
    }

    const panel = await makeSendPanel({
      hunter,
      data,
      onSent: () => {
        openSnuid = null;
        render();
      },
      onCancel: () => {
        openSnuid = null;
        panel.remove();
        row.classList.remove('is-open');
      },
    });

    if (openSnuid === hunter.snuid) {
      row.append(panel);
      panel.querySelector('.mhui-item-picker-trigger')?.focus();
    }
  };

  /**
   * Re-check each friend's sent list with the game.
   *
   * @param {HTMLElement} button The check button.
   */
  const scan = async (button) => {
    if (scanning) {
      scanning = false;
      return;
    }

    scanning = true;
    const label = button.querySelector('span');
    const toCheck = everyone.filter((hunter) => !data.sent[hunter.snuid]);

    for (const [index, hunter] of toCheck.entries()) {
      if (!scanning || !document.contains(root)) {
        break;
      }

      label.textContent = `Checking ${index + 1} of ${toCheck.length}… (stop)`;
      await loadPossibleGifts(hunter);
      await new Promise((resolve) => setTimeout(resolve, SCAN_DELAY));
    }

    scanning = false;
    if (document.contains(root)) {
      label.textContent = 'Check who I’ve gifted';
      render();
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
    if (data.isPreview) {
      el('div', 'mh-winter-tree-preview-note', 'Preview with made-up data. Nothing is sent and nothing is saved.', header);
    }

    if (data.canOpen) {
      el('div', 'mh-winter-tree-closed', 'The Gift Opening Ceremony has started, so presents can’t be left under trees any more.', header);
    } else if (data.ceremonyDate) {
      el('div', 'mh-winter-tree-deadline', `Leave presents before the Gift Opening Ceremony: ${data.ceremonyDate}, 4:00 PM UTC.`, header);
    }

    tabs.replaceChildren();
    [
      { id: 'owed', label: `Send back (${owed.length})` },
      { id: 'unsent', label: `Not gifted (${showInactive ? unsent.length : unsentActive.length})` },
      { id: 'sent', label: `Gifted (${sent.length})` },
    ].forEach((tab) => {
      const tabButton = el('button', `mh-winter-tree-tab${tab.id === activeTab ? ' active' : ''}`, tab.label, tabs);
      tabButton.type = 'button';
      tabButton.addEventListener('click', () => {
        activeTab = tab.id;
        openSnuid = null;
        render();
      });
    });

    let rows = { owed, unsent, sent }[activeTab];
    if ('unsent' === activeTab && !showInactive) {
      rows = unsentActive;
    }

    list.replaceChildren();
    if (!rows.length) {
      const empty = {
        owed: 'Nobody is waiting on a present from you.',
        unsent: 'You’ve left a present for everyone.',
        sent: 'You haven’t left any presents yet.',
      }[activeTab];
      el('div', 'mh-winter-tree-empty', empty, list);
    }

    const canSend = !data.canOpen;
    rows.forEach((hunter) => list.append(makeRow(hunter, data, canSend ? openSend : null)));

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

  const checkButton = makeMhButton({ text: 'Check who I’ve gifted', size: 'small', className: 'lightBlue mh-winter-tree-scan', appendTo: footer });
  checkButton.addEventListener('click', (event) => {
    event.preventDefault();
    scan(checkButton);
  });

  el('div', 'mh-winter-tree-footnote', 'Looks up each hunter one at a time, so it can take a while.', footer);

  render();
};

/**
 * Add the tree tracker to profiles.
 */
const winterTree = () => {
  onRequest('events/winter_hunt_profile_tree.php', (response, request) => {
    onTreeRequest(response, request).catch((error) => debuglog('better-gifts', 'Winter tree tracking failed', error));
  });

  onNavigation(() => setTimeout(decorateProfile, 250), { page: 'hunterprofile' });

  onModuleToggle(MODULE_ID, {
    enable: decorateProfile,
    disable: () => {
      scanning = false;
      document.querySelectorAll('.mh-winter-tree-status, .mh-winter-tree-preview-tree').forEach((element) => element.remove());
    },
  });
};

export default winterTree;
