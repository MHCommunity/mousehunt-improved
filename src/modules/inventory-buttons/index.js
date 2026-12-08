import { addStyles, formatNumber, getSetting, onNavigation, parseNumber } from '@utils';

import settings from './settings';

import onlyAllButOneStyles from './styles/only-all-but-one.css';

let isOpening = false;

/**
 * Get the "Open All But One" button setting.
 *
 * @return {string} 'off', 'show', or 'only'.
 */
const getAllButOneMode = () => getSetting('inventory-buttons.open-all-but-one-0', 'off');

/**
 * Open a convertible directly, without going through the item view.
 *
 * Using the item view's convert form shows the results on top of the item
 * view and queues it to reload when the results are closed, so the item view
 * would pop back up afterwards.
 *
 * @param {HTMLElement} element The element.
 * @param {string}      type    The type of action (one, all-but-one, all).
 */
const useConvertible = (element, type) => {
  const typeOptions = new Set(['one', 'all-but-one', 'all']);
  if (isOpening || !typeOptions.has(type)) {
    return;
  }

  const item = element.closest('.inventoryPage-item');
  const itemType = item?.getAttribute('data-item-type');
  if (!itemType) {
    return;
  }

  const quantityEl = item.querySelector('.quantity');
  const maxQuantity = quantityEl ? parseNumber(quantityEl.textContent) : 1;

  // The game only lets you open 500 at a time.
  let quantity = 1;
  if ('all' === type) {
    quantity = Math.min(maxQuantity, 500);
  } else if ('all-but-one' === type) {
    quantity = Math.min(maxQuantity - 1, 500);
  }

  if (quantity < 1) {
    return;
  }

  isOpening = true;
  element.classList.add('disabled');

  const done = () => {
    isOpening = false;
    element.classList.remove('disabled');
  };

  hg.utils.UserInventory.useConvertible(
    itemType,
    quantity,
    (data) => {
      done();

      if (data?.convertible_open) {
        new hg.views.ConvertibleOpenView(data.convertible_open).show();
      }

      const newQuantity = data?.inventory?.[itemType]?.quantity;
      if (quantityEl && newQuantity !== undefined) {
        quantityEl.textContent = formatNumber(newQuantity);
      }
    },
    done
  );
};

/**
 * Add the 'Open All but One' buttons to convertible items.
 */
const addOpenButtons = () => {
  const convertibles = document.querySelectorAll(
    '.inventoryPage-tagContent-tagGroup[data-tag="convertibles"] .inventoryPage-item.convertible[data-item-classification="convertible"]'
  );
  const chests = document.querySelectorAll(
    '.inventoryPage-tagContent-tagGroup[data-tag="treasure_chests"] .inventoryPage-item.convertible[data-item-classification="convertible"]'
  );

  const allItems = [...convertibles, ...chests];

  allItems.forEach((item) => {
    if (!item) {
      return;
    }

    const button = item.querySelector('.inventoryPage-item-button[data-item-action="single"]');
    if (!button) {
      return;
    }

    const itemType = item.getAttribute('data-item-type');
    if (!itemType) {
      return;
    }

    const quantity = item.querySelector('.quantity');
    if (!quantity) {
      return;
    }

    const makeNewButton = (text) => {
      const action = text.toLowerCase().replaceAll(' ', '-');

      const itemsToSkip = new Set(['kilohertz_processor_convertible', 'dragon_skull_convertible', 'cursed_skull_convertible']);

      // Dont add the all or all but one buttons to specific items.
      if (('all-but-one' === action || 'all' === action) && itemsToSkip.has(itemType)) {
        return;
      }

      if (item.querySelector(`.inventoryPage-item-button[data-item-action="${action}"]`)) {
        return;
      }

      const newButton = button.cloneNode(true);

      newButton.classList.add('mh-improved-open-button', `open-${action}`);
      newButton.textContent = `Open ${text}`;
      newButton.value = text;
      newButton.setAttribute('data-item-action', action);
      newButton.removeAttribute('onclick');

      button.after(newButton);
    };

    if (getSetting('inventory-buttons.open-one', true)) {
      makeNewButton('One');
    }

    if ('off' !== getAllButOneMode() && quantity.textContent !== '1') {
      makeNewButton('All But One');
    }

    if (getSetting('inventory-buttons.open-all', true)) {
      makeNewButton('All');
    }
  });
};

/**
 * Listen for clicks on our buttons.
 *
 * The listener is delegated rather than bound to each button because the game's
 * inventory search clones matching items into the search results group without
 * their event listeners, which would leave the cloned buttons doing nothing.
 */
const addClickListener = () => {
  document.addEventListener('click', (event) => {
    const button = event.target?.closest?.('.mh-improved-open-button');
    if (!button) {
      return;
    }

    event.preventDefault();
    useConvertible(button, button.getAttribute('data-item-action'));
  });
};

/**
 * Initialize the module.
 */
const init = () => {
  const allButOneMode = getAllButOneMode();
  if ('only' === allButOneMode) {
    addStyles(onlyAllButOneStyles, 'inventory-buttons');
  }

  if (getSetting('inventory-buttons.open-one', true) || 'off' !== allButOneMode || getSetting('inventory-buttons.open-all', true)) {
    addClickListener();

    onNavigation(addOpenButtons, {
      page: 'inventory',
      tab: 'special',
      anySubtab: true,
    });
  }
};

/**
 * Initialize the module.
 */
export default {
  id: 'inventory-buttons',
  name: 'Convertible Opening Buttons',
  type: 'inventory-shops',
  alwaysLoad: true,
  groupSettings: true,
  description: 'Choose which opening buttons to add to convertibles in your inventory.',
  load: init,
  settings,
};
