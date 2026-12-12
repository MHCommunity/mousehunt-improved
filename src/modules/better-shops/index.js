import { addStyles, formatGold, getCurrentPage, getFlag, getSetting, onNavigation, onRequest } from '@utils';

import settings from './settings';

import qtyButtons from './modules/quantity-buttons';
import qtyButtonsStyles from './modules/quantity-buttons/styles.css';
import qtyTotals from './modules/quantity-totals';

import maxOwnedHide from './modules/hide-max-owned/styles.css';
import ownedSkinsCollapse from './modules/owned-skins/collapse.css';
import ownedSkinsHide from './modules/owned-skins/hide.css';

import * as imported from './styles/*.css'; // eslint-disable-line import/no-unresolved
const styles = imported;

/**
 * Update the input field placeholder, add qty buttons, and listen for the enter key.
 */
const updateInputField = async () => {
  const purchaseBlocks = document.querySelectorAll('.itemPurchaseView-action-state.view');
  if (!purchaseBlocks) {
    return;
  }

  const addQuantityButtons = getSetting('better-shops.qty-buttons', true);

  purchaseBlocks.forEach((block) => {
    const qty = block.querySelector('.itemPurchaseView-action-maxPurchases');
    if (!qty) {
      return;
    }

    const input = block.querySelector('input');
    if (!input) {
      return;
    }

    const maxQty = qty.textContent.replace(' (Inventory max)', '') || 0;

    input.setAttribute('placeholder', maxQty);

    // Cap the arrows, scroll wheel, and typed values at the item's inventory limit.
    const container = block.closest('.itemPurchaseView-container');
    const inventoryMax = Number.parseInt(container?.dataset.maxInventoryQuantity, 10);
    if (inventoryMax > 0) {
      input.max = Math.max(inventoryMax - (Number.parseInt(container.dataset.numOwned, 10) || 0), 0);
    }

    if (input.max && input.dataset.mhiShopMax !== 'true') {
      input.dataset.mhiShopMax = 'true';

      input.addEventListener('input', () => {
        const max = Number.parseInt(input.max, 10) || 0;
        if (Number.parseInt(input.value, 10) > max) {
          input.value = max;
        }
      });
    }

    // listen for the enter key when the input is focused
    const buyButton = block.querySelector('.itemPurchaseView-action-form-button.buy');
    if (buyButton && input.dataset.mhiShopEnter !== 'true') {
      input.dataset.mhiShopEnter = 'true';

      const onKeydown = (e) => {
        if ('Enter' === e.key) {
          buyButton.click();

          setTimeout(() => {
            const confirmButton = document.querySelector('.itemPurchaseView-container.confirmPurchase .itemPurchaseView-action-confirm-button');
            if (confirmButton) {
              confirmButton.focus();
            }
          }, 200);
        }
      };

      input.addEventListener('keydown', onKeydown);
    }

    // Buying with a blank quantity buys one, so Buy then Confirm is enough. This runs before the game's onclick reads the input.
    if (buyButton && input.dataset.mhiShopDefaultOne !== 'true') {
      input.dataset.mhiShopDefaultOne = 'true';

      buyButton.addEventListener(
        'click',
        () => {
          // A half-typed number like "1e" also reads as blank, so leave those for the game's error.
          if ('' === input.value.trim() && !input.validity.badInput) {
            input.value = '1';
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        },
        { capture: true }
      );
    }

    qtyTotals(block, input);

    if (addQuantityButtons) {
      if (!container || container.classList.contains('lil_jill') || container.classList.contains('big_jack')) {
        return;
      }
      qtyButtons(block, input, maxQty, input.max || Infinity);
    }
  });
};

/**
 * Copy owned counts from a purchase response onto the items, since the game only updates its data cache.
 *
 * @param {Object} response The purchase response.
 */
const syncOwnedCounts = (response) => {
  Object.values(response?.inventory || {}).forEach((item) => {
    if (!item?.type) {
      return;
    }

    document.querySelectorAll(`.itemPurchaseView-container[data-item-type="${CSS.escape(item.type)}"]`).forEach((container) => {
      container.setAttribute('data-num-owned', item.quantity);
    });
  });
};

/**
 * Check whether a shop item is shown collapsed.
 *
 * @param {Element} item The shop item.
 *
 * @return {boolean} Whether the item is collapsed.
 */
const isCollapsedItem = (item) => {
  if (item.classList.contains('own_max')) {
    return true;
  }

  return item.classList.contains('skin') && Number.parseInt(item.dataset.numOwned, 10) > 0 && !getFlag('better-shops-no-collapse-owned-skins');
};

/**
 * Move collapsed items to the bottom of each shop list, above the premium items.
 */
const moveCollapsedItems = () => {
  document.querySelectorAll('.mousehuntHud-page-subTabContent.hasShop').forEach((list) => {
    const children = [...list.children];

    // Premium items stay last, and so does anything after them.
    let anchorIndex = children.findIndex((child) => child.classList.contains('donation'));
    if (-1 === anchorIndex) {
      anchorIndex = children.length;
    }

    const anchor = children[anchorIndex] || null;
    children
      .slice(0, anchorIndex)
      .filter((child) => child.classList.contains('itemPurchaseView-container') && isCollapsedItem(child))
      .forEach((item) => list.insertBefore(item, anchor));
  });
};

/**
 * Main function.
 */
const main = () => {
  const body = document.querySelector('body');
  if (!body) {
    return;
  }

  body.classList.add('shopCustomization');

  // Remove the 'Cost:' text.
  const golds = document.querySelectorAll('.itemPurchaseView-action-goldGost');
  if (golds) {
    golds.forEach((gold) => {
      if (gold.textContent.includes('Cost:')) {
        gold.textContent = gold.textContent.replace('Cost:', '');
      }

      if (!gold.textContent.length) {
        // get the the nearest parent element with the class 'itemPurchaseView-container'
        const container = gold.closest('.itemPurchaseView-container');
        if (container) {
          const goldCost = container.getAttribute('data-gold-cost');
          if (goldCost) {
            gold.textContent = formatGold(Number.parseInt(goldCost, 10));
          }
        }
      }
    });
  }

  // Fix the buy/sell buttons.
  const buyBtns = document.querySelectorAll('.itemPurchaseView-action-form-button.buy');
  if (buyBtns) {
    buyBtns.forEach((btn) => {
      btn.classList.add('mousehuntActionButton');
      btn.innerHTML = '<span>Buy</span>';
    });
  }

  const sellBtns = document.querySelectorAll('.itemPurchaseView-action-form-button.sell');
  if (sellBtns) {
    sellBtns.forEach((btn) => {
      btn.classList.add('mousehuntActionButton');
      btn.classList.add('lightBlue');
      btn.innerHTML = '<span>Sell</span>';
    });
  }

  updateInputField();
  moveCollapsedItems();

  const owned = document.querySelectorAll('.itemPurchaseView-action-purchaseHelper-owned');
  if (owned) {
    owned.forEach((ownedItem) => {
      if (ownedItem.getAttribute('data-moved-to-title')) {
        return;
      }

      const nameEl = ownedItem.closest('.itemPurchaseView-container')?.querySelector('.itemPurchaseView-content-name');
      if (!nameEl) {
        return;
      }

      ownedItem.setAttribute('data-moved-to-title', 'true');

      nameEl.append(ownedItem);
    });
  }

  const kingsCart = document.querySelectorAll('.itemPurchaseView-container.kingsCartItem');
  if (kingsCart) {
    kingsCart.forEach((cart) => {
      const input = cart.querySelector('input');
      if (input) {
        input.value = '';
      }
    });
  }

  const shopQty = document.querySelectorAll('.itemPurchaseView-action-quantity input');
  if (!shopQty) {
    return;
  }

  shopQty.forEach((qty) => {
    qty.setAttribute('maxlength', '100');

    // A number input gets the arrows and scroll wheel stepping, and the game reads it on input.
    qty.type = 'number';
    qty.min = 0;
  });

  const itemStats = document.querySelectorAll('.itemViewStatBlock');
  if (itemStats) {
    itemStats.forEach((stat) => {
      if (stat.classList.contains('horizontal')) {
        return;
      }

      const contentSection = stat.parentNode.parentNode.querySelector('.itemPurchaseView-content-container');
      if (contentSection) {
        contentSection.append(stat);
      }
    });
  }

  const itemStatsTitle = document.querySelectorAll('.itemViewStatBlock.horizontal .itemViewStatBlock-stat');
  if (itemStatsTitle) {
    itemStatsTitle.forEach((title) => {
      if (title.classList.contains('title') || title.classList.contains('powerType')) {
        const imageContainer = title.parentNode.parentNode.parentNode.parentNode.parentNode.querySelector('.itemPurchaseView-image-container');
        if (imageContainer) {
          imageContainer.append(title);
        }
      }
    });
  }
};

/**
 * Initialize the module.
 */
const init = () => {
  const stylesToAdd = [...styles];

  const hideMaxOwned = getFlag('better-shops-hide-max-owned');
  if (hideMaxOwned) {
    stylesToAdd.push(maxOwnedHide);
  }

  if (!getFlag('better-shops-no-collapse-owned-skins')) {
    stylesToAdd.push(hideMaxOwned ? ownedSkinsHide : ownedSkinsCollapse);
  }

  if (getSetting('better-shops.qty-buttons', true)) {
    stylesToAdd.push(qtyButtonsStyles);
  }

  addStyles(stylesToAdd, 'better-shops');

  onNavigation(main, {
    page: 'shops',
  });

  // The shop styles aren't all scoped to the shop page, so drop the class when leaving it.
  onNavigation(() => {
    if ('shops' !== getCurrentPage()) {
      document.body.classList.remove('shopCustomization');
    }
  });

  onRequest('purchases/itempurchase.php', (response) => {
    syncOwnedCounts(response);
    updateInputField();
  });
};

/**
 * Initialize the module.
 */
export default {
  id: 'better-shops',
  name: 'Better Shops',
  type: 'inventory-shops',
  default: true,
  description: 'Improve the shop layout, collapse trap skins and maxed-out items you already own, and more.',
  load: init,
  settings,
};
