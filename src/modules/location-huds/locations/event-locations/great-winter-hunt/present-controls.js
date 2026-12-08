import { compareItemGroups, getData, getItemGroups, makeElement, makeMhButton, parseNumber } from '@utils';

// Kept between openings, so the next hunter's presents come up the same way.
let currentSort = 'name';
let currentCategory = '';

/**
 * Get a present's name.
 *
 * @param {HTMLElement} gift The present.
 *
 * @return {string} The name.
 */
const getName = (gift) => gift.dataset.name || gift.querySelector('.name span')?.textContent || '';

/**
 * Get how many of a present we have.
 *
 * @param {HTMLElement} gift The present.
 *
 * @return {number} The quantity.
 */
const getQuantity = (gift) => parseNumber(gift.querySelector('.quantity')?.textContent || '0');

/**
 * Whether a present goes after the rest by default: skins, and the tree that's only ever a skin.
 *
 * @param {HTMLElement} gift The present.
 *
 * @return {boolean} Whether it goes last.
 */
const isSkin = (gift) => {
  const name = getName(gift);
  return name.includes('Skin') || name.includes('Chrome Celestial Jubokko Tree');
};

/**
 * Compare two presents by name.
 *
 * @param {HTMLElement} a A present.
 * @param {HTMLElement} b Another present.
 *
 * @return {number} The sort order.
 */
const byName = (a, b) => getName(a).localeCompare(getName(b));

/**
 * Put the presents in the chosen order.
 *
 * @param {HTMLElement} container The present list.
 */
const sortPresents = (container) => {
  const gifts = [...container.querySelectorAll('.gift')];

  const sorters = {
    name: (a, b) => Number(isSkin(a)) - Number(isSkin(b)) || byName(a, b),
    'name-reverse': (a, b) => byName(b, a),
    quantity: (a, b) => getQuantity(b) - getQuantity(a) || byName(a, b),
    'quantity-reverse': (a, b) => getQuantity(a) - getQuantity(b) || byName(a, b),
  };

  gifts.sort(sorters[currentSort] || sorters.name).forEach((gift) => container.append(gift));
};

/**
 * Hide the presents outside the chosen category.
 *
 * @param {HTMLElement} container The present list.
 */
const filterPresents = (container) => {
  container.querySelectorAll('.gift').forEach((gift) => {
    gift.classList.toggle('mh-present-filtered', Boolean(currentCategory) && gift.dataset.mhCategory !== currentCategory);
  });
};

/**
 * Tag each present with its category, from the item data.
 *
 * @param {HTMLElement[]} gifts The presents.
 *
 * @return {Promise<Map<string, number>>} How many presents are in each category, in display order.
 */
const tagCategories = async (gifts) => {
  const items = await getData('items');
  const itemsByType = new Map((Array.isArray(items) ? items : []).map((item) => [item.type, item]));

  const counts = new Map();
  for (const gift of gifts) {
    const item = itemsByType.get(gift.dataset.type);
    const category = item ? getItemGroups(item)[0] : 'Other';
    gift.dataset.mhCategory = category;
    counts.set(category, (counts.get(category) || 0) + 1);
  }

  return counts;
};

/**
 * Add sort buttons and a category filter above the presents in the Send a Winter Hunt Present dialog.
 *
 * @param {HTMLElement} container The present list.
 */
const addPresentControls = async (container) => {
  const searchContainer = document.querySelector('.winter_hunt_profile_tree_possible_gifts-searchContainer');
  if (!searchContainer || searchContainer.parentElement.querySelector('.mh-present-controls')) {
    sortPresents(container);
    return;
  }

  const controls = makeElement('div', 'mh-present-controls');
  searchContainer.before(controls);

  const sortWrapper = makeElement('div', 'mh-present-sort', '', controls);
  makeElement('span', 'mh-present-label', 'Sort by:', sortWrapper);

  const sortButtons = {};
  const setSort = (sort) => {
    currentSort = currentSort === sort ? `${sort}-reverse` : sort;
    sortPresents(container);
    Object.entries(sortButtons).forEach(([key, button]) => {
      button.setAttribute('aria-pressed', String(currentSort.startsWith(key)));
    });
  };

  for (const [key, text] of [
    ['name', 'Name'],
    ['quantity', 'Quantity'],
  ]) {
    sortButtons[key] = makeMhButton({
      text,
      size: 'tiny',
      className: ['lightBlue', 'mh-present-sort-button'],
      callback: (event) => {
        event?.preventDefault?.();
        setSort(key);
      },
      appendTo: sortWrapper,
    });
    sortButtons[key].setAttribute('aria-pressed', String(currentSort.startsWith(key)));
  }

  sortPresents(container);

  const gifts = [...container.querySelectorAll('.gift')];
  const counts = await tagCategories(gifts);
  if (counts.size < 2) {
    return;
  }

  const filterLabel = makeElement('label', 'mh-present-filter', '', controls);
  makeElement('span', 'mh-present-label', 'Show:', filterLabel);
  const select = makeElement('select', 'mh-present-filter-select', '', filterLabel);

  const allOption = makeElement('option', '', `Everything (${gifts.length})`, select);
  allOption.value = '';
  for (const [category, count] of [...counts].sort(([a], [b]) => compareItemGroups(a, b))) {
    const option = makeElement('option', '', `${category} (${count})`, select);
    option.value = category;
  }

  if (!counts.has(currentCategory)) {
    currentCategory = '';
  }

  select.value = currentCategory;
  select.addEventListener('change', () => {
    currentCategory = select.value;
    filterPresents(container);
  });

  filterPresents(container);
};

export default addPresentControls;
