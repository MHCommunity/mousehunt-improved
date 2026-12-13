import { getSetting, saveSetting } from './settings';
import { getUserSetupDetails } from './user';

/**
 * Creates an element with the given tag, class name, text, and appends it to the given element.
 *
 * @param {string}      tag        The tag of the element to create.
 * @param {string}      [classes]  The classes of the element to create.
 * @param {string}      [text]     The text of the element to create.
 * @param {HTMLElement} [appendTo] The element to append the created element to.
 *
 * @example
 * ```js
 * makeElement('div', 'my-class', 'Hello, world!', document.body);
 * ```
 *
 * @example
 * ```js
 * const myElement = makeElement('div', 'my-class', 'Hello, world!');
 * myElement.addEventListener('click', () => console.log('Element clicked!'));
 * document.body.append(myElement);
 * ```
 *
 * @return {HTMLElement} The created element.
 */
const makeElement = (tag, classes = '', text = '', appendTo = null) => {
  const element = document.createElement(tag);

  // if classes is an array, join it with a space.
  if (Array.isArray(classes)) {
    classes = classes.join(' ');
  }

  if (classes && classes.length) {
    element.className = classes;
  }

  element.innerHTML = text;

  if (appendTo) {
    appendTo.append(element);
  }

  return element;
};

/**
 * Escape a player-supplied string (names, team names) for use in markup.
 *
 * Leaves `&` alone so names the game already sends entity-encoded still render
 * the same; escaping the rest is enough to stop tags or attribute breakouts.
 *
 * @param {*} value The value to escape.
 *
 * @return {string} The escaped string.
 */
const escapeHtml = (value = '') => {
  return `${value ?? ''}`.replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
};

/**
 * Replace the first occurrence of a string in an element's text nodes.
 *
 * Edits the text in place, so the element's children and the game's event listeners are kept.
 *
 * @param {Element} element The element to search.
 * @param {string}  search  The text to find.
 * @param {string}  replace The replacement text.
 *
 * @return {boolean} Whether the text was found.
 */
const replaceTextInElement = (element, search, replace) => {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (walker.currentNode.nodeValue.includes(search)) {
      walker.currentNode.nodeValue = walker.currentNode.nodeValue.replace(search, replace);
      return true;
    }
  }

  return false;
};

/**
 * Make an element, append it to a parent, and return the new element.
 *
 * Same as makeElement, but drops empty entries from a classes array.
 *
 * @param {string}      tag      The tag name.
 * @param {string|Array} classes Classes for the element.
 * @param {string}      text     Text content.
 * @param {HTMLElement} appendTo Optional parent.
 *
 * @return {HTMLElement} The new element.
 */
const make = (tag, classes = '', text = '', appendTo = null) => {
  const element = makeElement(tag, Array.isArray(classes) ? classes.filter(Boolean) : classes, text);
  if (appendTo) {
    appendTo.append(element);
  }

  return element;
};

/**
 * Replace an existing element (matched within a container) with a new element,
 * or append the new element to the container if no match exists.
 *
 * @param {HTMLElement} container The container to search within and append to.
 * @param {string}      selector  The selector for the element to replace.
 * @param {HTMLElement} element   The new element.
 */
const replaceOrAppend = (container, selector, element) => {
  const existing = container.querySelector(selector);
  if (existing) {
    existing.replaceWith(element);
  } else {
    container.append(element);
  }
};

/**
 * Return an anchor element with the given text and href.
 *
 * @param {string}  text            Text to use for link.
 * @param {string}  href            URL to link to.
 * @param {boolean} [tiny]          Use the tiny button style.
 * @param {Array}   [extraClasses]  Extra classes to add to the link.
 * @param {boolean} [encodeAsSpace] Encode spaces as %20.
 *
 * @return {string} HTML for link.
 */
const makeButton = (text, href, tiny = true, extraClasses = [], encodeAsSpace = false) => {
  href = href.replaceAll(/\s/g, '_').replaceAll('$', '_');
  href = encodeAsSpace ? href.replaceAll('_', '%20') : href.replaceAll(/\s/g, '_');

  return makeMhButton({
    text,
    size: tiny ? 'tiny' : 'small',
    className: extraClasses,
  });
};

/**
 * Create a MouseHunt button.
 *
 * @param {Object}       opts             The options for the button.
 * @param {string}       opts.text        The text for the button.
 * @param {string}       [opts.size]      The size of the button. 'small', 'tiny', 'large', or ''. Default is 'tiny'.
 * @param {string}       [opts.element]   The element to create. Default is 'a'.
 * @param {string}       [opts.id]        The id to use for the button.
 * @param {Array|string} [opts.className] The class name(s) to add to the button.
 * @param {string}       [opts.title]     The title for the button.
 * @param {Function}     [opts.callback]  The callback for the button.
 * @param {HTMLElement}  [opts.appendTo]  The element to append the button to.
 *
 * @return {HTMLElement} The created button.
 */
const makeMhButton = (opts) => {
  const { text = '', size = 'tiny', element = 'a', id = null, className = [], title = null, callback = null, appendTo = null } = opts;

  const classes = ['mousehuntActionButton'];

  if (size) {
    classes.push(size);
  }

  if (Array.isArray(className)) {
    classes.push(...className);
  } else if (typeof className === 'string' && className.length) {
    classes.push(...className.split(' '));
  }

  const button = makeElement(element, classes);

  if (id) {
    button.id = id;
  }

  if (title) {
    button.title = title;
  }

  makeElement('span', '', text, button);

  if (typeof callback === 'function') {
    button.addEventListener('click', (event) => {
      callback(event);
    });
  }

  if (appendTo) {
    appendTo.append(button);
  }

  return button;
};

/**
 * Return an anchor element with the given text and href.
 *
 * @param {string}  text            Text to use for link.
 * @param {string}  href            URL to link to.
 * @param {boolean} [encodeAsSpace] Encode spaces as %20.
 *
 * @return {string} HTML for link.
 */
const makeLink = (text, href, encodeAsSpace = false) => {
  if (encodeAsSpace) {
    href = href.replaceAll('_', '%20');
  }

  return `<a href="${href}" target="_mouse" class="mousehuntActionButton tiny"><span>${text}</span></a>`;
};

/**
 * Creates a favorite button that can toggle.
 *
 * @param {Object} options                The options for the button.
 * @param {string} [options.selector]     The selector for the button.
 * @param {string} [options.size]         Whether or not to use the small version of the button.
 * @param {string} [options.active]       Whether or not the button should be active by default.
 * @param {string} [options.onChange]     The function to run when the button is toggled.
 * @param {string} [options.onActivate]   The function to run when the button is activated.
 * @param {string} [options.onDeactivate] The function to run when the button is deactivated.
 *
 * @example
 * ```js
 * createFavoriteButton({
 *   id: 'testing_favorite',
 *   target: infobar,
 *   size: 'small',
 *   defaultState: false,
 * });
 * ```
 *
 * @return {HTMLElement} The created button.
 */
const makeFavoriteButton = async (options) => {
  const { id = null, target = null, size = 'small', state = false, isSetting = true, defaultState = false, onChange = null, onActivate = null, onDeactivate = null } = options;

  const existing = document.querySelector(`#${id}`);
  if (existing) {
    existing.remove();
  }

  const star = document.createElement('a');

  star.classList.add('custom-favorite-button');
  if (size === 'small') {
    star.classList.add('custom-favorite-button-small');
  }

  star.id = id;
  star.setAttribute('data-item-id', id);
  star.setAttribute('href', '#');

  star.style.display = 'inline-block';

  let currentSetting = false;
  currentSetting = isSetting ? getSetting(id, defaultState) : state;

  if (currentSetting) {
    star.classList.add('active');
  } else {
    star.classList.add('inactive');
  }

  star.addEventListener('click', async (e) => {
    star.classList.add('busy');
    e.preventDefault();
    e.stopPropagation();
    const currentStar = e.target;
    const currentState = !currentStar.classList.contains('active');

    if (onChange !== null) {
      await onChange(currentState);
    } else if (isSetting) {
      saveSetting(id, currentState);
    }

    currentStar.classList.remove('inactive');
    currentStar.classList.remove('active');

    if (currentState) {
      currentStar.classList.add('active');
      if (onActivate !== null) {
        await onActivate(currentState);
      }
    } else {
      currentStar.classList.add('inactive');
      if (onDeactivate !== null) {
        await onDeactivate(currentState);
      }
    }

    /* Wait a tiny bit so that the user can see it did something. */
    setTimeout(() => currentStar.classList.remove('busy'), 300);
  });

  if (target) {
    target.append(star);
  }

  return star;
};

/**
 * Build a popup.
 *
 * Available templates are
 * - `ajax`: `{*prefix*}` (title) `{*suffix*}` (close button area) no close button in lower right.
 * - `default`: `{*title*}` `{*content*}`.
 * - `error`: in red, with error icon`{*title*}` `{*content*}`.
 * - `largerImage`: full width image `{*title*}` `{*image*}`.
 * - `largerImageWithClass`: smaller than larger image, with caption `{*title*}` `{*image*}` `{*imageCaption*}` `{*imageClass*}` (goes on the img tag).
 * - `loading`: Just says loading.
 * - `multipleItems`: `{*title*}` `{*content*}` `{*items*}`.
 * - `singleItemLeft`: `{*title*}` `{*content*}` `{*items*}`.
 * - `singleItemRight`: `{*title*}` `{*content*}` `{*items*}`.
 *
 * @param {Object}  options                  The popup options.
 * @param {string}  [options.title]          The title of the popup.
 * @param {string}  [options.content]        The content of the popup.
 * @param {boolean} [options.hasCloseButton] Whether or not the popup has a close button.
 * @param {string}  [options.template]       The template to use for the popup.
 * @param {boolean} [options.show]           Whether or not to show the popup.
 * @param {string}  [options.className]      The class name to add to the popup.
 *
 * @example
 * ```js
 * createPopup({
 *  title: 'Popup Title',
 *  content: 'This is the content of the popup.',
 * });
 * ```
 *
 * @return {boolean|Object} The popup object or false if we can't create it.
 */
const createPopup = (options) => {
  // If we don't have jsDialog, bail.
  if ('undefined' === typeof jsDialog || !jsDialog) {
    return false;
  }

  // Default to sensible values.
  const settings = Object.assign(
    {},
    {
      title: '',
      content: '',
      hasCloseButton: true,
      template: 'default',
      show: true,
      className: '',
    },
    options
  );

  // Initiate the popup.
  const popup = new jsDialog();
  popup.setIsModal(!settings.hasCloseButton);

  // Set the template & add in the content.
  popup.setTemplate(settings.template);
  popup.addToken('{*title*}', settings.title);
  popup.addToken('{*content*}', settings.content);

  popup.setAttributes({
    className: settings.className,
  });

  // If we want to show the popup, show it.
  if (settings.show) {
    popup.show();
  }

  return popup;
};

/**
 * Make a tooltip.
 *
 * @param {Object}      options             The options for the tooltip.
 * @param {HTMLElement} [options.appendTo]  The element to append the tooltip to.
 * @param {string}      [options.className] The class name to add to the tooltip.
 * @param {string}      [options.text]      The text for the tooltip.
 *
 * @return {HTMLElement|boolean} The tooltip or false if we can't create it.
 */
const makeTooltip = (options) => {
  const { appendTo = null, className = '', text = '' } = options;

  const tooltip = makeElement('div', ['PreferencesPage__blackTooltip', 'mh-improved-tooltip', className]);
  makeElement('span', 'PreferencesPage__blackTooltipText', text, tooltip);

  if (appendTo) {
    appendTo.append(tooltip);
  }

  return tooltip;
};

/**
 * Make a page.
 *
 * @param {string|HTMLElement|Function} content The content for the page.
 */
const makePage = (content) => {
  /**
   * Set the content of the page being created.
   */
  const setContent = () => {
    const pageContainer = document.querySelector('.mousehuntHud-page-tabContentContainer');
    if (!pageContainer) {
      return;
    }

    if (typeof content === 'function') {
      pageContainer.innerHTML = '';
      content(pageContainer);
    } else if (typeof content === 'object' && content instanceof HTMLElement) {
      pageContainer.innerHTML = '';
      pageContainer.append(content);
    } else {
      pageContainer.innerHTML = content;
    }
  };

  if (!hg?.utils?.PageUtil?.setPage) {
    return;
  }

  hg.utils.PageUtil.setPage('PrivacyPolicy', {}, setContent, setContent);
};

let hasMathButtonKeyListeners = false;

/**
 * Swap the math button text between plus and minus based on the shift key.
 *
 * @param {Element}              buttonText The button's text element.
 * @param {KeyboardEvent|Object} e          The event with the shift key state.
 */
const updateMathButtonText = (buttonText, e) => {
  const text = e.shiftKey ? buttonText.dataset.minusText : buttonText.dataset.plusText;
  if (text && buttonText.innerText !== text) {
    buttonText.innerText = text;
  }
};

/**
 * Update every math button's text based on the shift key.
 *
 * @param {KeyboardEvent} e The keyboard event.
 */
const onMathButtonKey = (e) => {
  if ('Shift' !== e.key) {
    return;
  }

  document.querySelectorAll('.mh-improved-math-button > span').forEach((buttonText) => {
    updateMathButtonText(buttonText, e);
  });
};

/**
 * Add a single pair of window listeners that update every math button on the page.
 *
 * Adding listeners per button meant they were never removed, and piled up every time the
 * buttons were rebuilt.
 */
const addMathButtonKeyListeners = () => {
  if (hasMathButtonKeyListeners) {
    return;
  }

  hasMathButtonKeyListeners = true;

  window.addEventListener('keydown', onMathButtonKey);
  window.addEventListener('keyup', onMathButtonKey);
};

/**
 * Create a math button to add or subtract from an input.
 *
 * @param {number}      amount            The amount to add or subtract.
 * @param {Object}      opts              The options for the button.
 * @param {HTMLElement} [opts.appendTo]   The element to append the button to.
 * @param {HTMLElement} [opts.input]      The input to update.
 * @param {number}      [opts.maxQty]     The maximum quantity for the input.
 * @param {Array}       [opts.classNames] The class names to add to the button.
 * @param {Function}    [opts.getValue]   Custom getter for the current value, instead of reading the input.
 * @param {Function}    [opts.setValue]   Custom setter for the new value, instead of writing to the input.
 *
 * @return {HTMLElement} The created button.
 */
const makeMathButton = (amount, opts) => {
  const { appendTo = null, input = null, maxQty = 0, classNames = [], getValue = null, setValue = null } = opts;

  const button = makeElement('a', ['mousehuntActionButton', 'mh-improved-math-button', `mh-improved-math-button-${amount}`, ...classNames]);

  const plusText = amount > 0 ? `+${amount}` : amount;
  const minusText = amount > 0 ? `-${amount}` : amount;
  const buttonText = makeElement('span', '', plusText);
  buttonText.dataset.plusText = plusText;
  buttonText.dataset.minusText = minusText;

  buttonText.addEventListener('mouseover', (e) => updateMathButtonText(buttonText, e));
  addMathButtonKeyListeners();

  button.append(buttonText);

  button.addEventListener('click', (e) => {
    e.preventDefault();

    const rawValue = getValue ? getValue() : input.value;
    let current = Number.parseInt(String(rawValue).replaceAll(',', '').trim(), 10) || 0;
    if (Number.isNaN(current)) {
      current = 0;
    }

    const tempAmount = e.shiftKey ? -amount : amount;

    let newValue;
    if (current + tempAmount >= maxQty) {
      newValue = maxQty;
    } else if (current + tempAmount <= 0) {
      newValue = 0;
    } else {
      newValue = current + tempAmount;
    }

    if (setValue) {
      setValue(newValue);
      return;
    }

    input.value = newValue;

    const event = new Event('keyup');
    input.dispatchEvent(event);
  });

  if (appendTo) {
    appendTo.append(button);
  }

  return button;
};

/**
 * Create a series of math buttons.
 *
 * @param {Array}       amounts           The amounts to add or subtract.
 * @param {Object}      opts              The options for the buttons.
 * @param {HTMLElement} [opts.appendTo]   The element to append the button to.
 * @param {HTMLElement} [opts.input]      The input to update.
 * @param {number}      [opts.maxQty]     The maximum quantity for the input.
 * @param {Array}       [opts.classNames] The class names to add to the button.
 *
 * @return {Array} The created buttons.
 */
const makeMathButtons = (amounts, opts) => {
  const returnVal = [];
  amounts.forEach((amount) => {
    returnVal.push(makeMathButton(amount, opts));
  });

  return returnVal;
};

/**
 * Make a number on the page fill a quantity input when clicked, like the game's convertible popups.
 *
 * @param {HTMLElement}     target   The element to click, usually the owned or max count.
 * @param {HTMLElement}     input    The input to fill.
 * @param {number|Function} quantity The quantity to set, or a function returning it. Nothing happens when it's below 1.
 */
const fillQuantityOnClick = (target, input, quantity) => {
  if (!target || !input) {
    return;
  }

  const getQuantity = () => Number.parseInt(String('function' === typeof quantity ? quantity() : quantity).replaceAll(',', ''), 10) || 0;

  target._mhImprovedFillQuantity = { input, getQuantity };
  target.classList.add('mh-improved-fill-quantity');

  if (target.dataset.mhImprovedFillQuantity === 'true') {
    return;
  }

  target.dataset.mhImprovedFillQuantity = 'true';
  target.addEventListener('click', (event) => {
    const { input: targetInput, getQuantity: get } = target._mhImprovedFillQuantity;
    const value = get();
    if (value < 1 || targetInput.disabled) {
      return;
    }

    event.preventDefault();
    targetInput.value = value;

    // Some game inputs only read the quantity on keyup.
    targetInput.dispatchEvent(new Event('input', { bubbles: true }));
    targetInput.dispatchEvent(new Event('keyup', { bubbles: true }));
    targetInput.focus({ preventScroll: true });
  });
};

/**
 * Escape JSON for use in HTML.
 *
 * @param {Object} obj The object to escape.
 *
 * @return {string} The escaped JSON.
 */
const toEscapedJSON = (obj) => {
  return JSON.stringify(obj).replaceAll('"', '&quot;');
};

/**
 * Create a progress log link.
 *
 * @param {Object}   opts                       The options for generating the link.
 * @param {string}   opts.time                  The time duration for the progress log.
 * @param {Object[]} opts.catches               The array of catches.
 * @param {number}   opts.catches[].id          The ID of the mouse caught.
 * @param {number}   opts.catches[].caught      The number of times caught.
 * @param {number}   opts.catches[].environment The environment ID where caught.
 * @param {Object[]} opts.baits                 The array of baits used.
 * @param {number}   opts.baits[].id            The ID of the bait.
 * @param {number}   opts.baits[].used          The number of times the bait was used.
 * @param {number}   opts.baits[].catches       The number of catches made with the bait.
 * @param {number}   opts.baits[].fta           The number of times the bait failed to attract.
 * @param {number}   opts.baits[].ftc           The number of times the bait failed to catch.
 * @param {number}   opts.baits[].stale         The number of times the bait went stale.
 * @param {number}   opts.baits[].stolen        The number of times the bait was stolen.
 * @param {Object[]} opts.loots                 The array of loots collected.
 * @param {number}   opts.loots[].id            The ID of the loot.
 * @param {number}   opts.loots[].quantity      The quantity of the loot collected.
 *
 * @return {string} The generated progress log link.
 */
const makeProgressLogLink = (opts = {}) => {
  const progress = {
    time: opts.time || '1 day, 12 hours',
    catches: opts.catches || [],
    baits: opts.baits || [],
    loots: opts.loots || [],
  };

  const catches = {};
  const baits = {};
  const loots = {};

  progress.catches.forEach((mouse) => {
    catches[`${mouse.environment}_${mouse.id}`] = mouse.caught;
  });

  progress.baits.forEach((bait) => {
    baits[`${bait.id}_bu`] = bait.used || bait.catches + bait.fta + bait.ftc;
    baits[`${bait.id}_c`] = bait.catches;
    baits[`${bait.id}_m`] = bait.ftc;
    baits[`${bait.id}_af`] = bait.fta;
    baits[`${bait.id}_bs`] = bait.stale;
    baits[`${bait.id}_bl`] = bait.stolen;
  });

  progress.loots.forEach((loot) => {
    loots[loot.id] = loot.quantity;
  });

  return `<a href="#" onclick="app.views.HeadsUpDisplayView.hud.showLogSummary('${progress.time}', ${toEscapedJSON(catches)}, ${toEscapedJSON(baits)}, ${toEscapedJSON(loots)}); return false;" class="mh-ui-progress-log-link mousehuntActionButton small lightBlue"><span>${opts.text || 'View Progress Log'}</span></a>`;
};

/**
 * Wait for an element to appear in the DOM.
 *
 * If the element is found within the maximum number of attempts,
 * it returns a Promise that resolves with the found element(s). If the element is not found within the maximum number of attempts,
 * the function will return `undefined`.
 *
 * @param {string}  selector              The CSS selector of the element to wait for.
 * @param {Object}  [options]             The options for the function.
 * @param {number}  [options.maxAttempts] The maximum number of attempts to wait for the element.
 * @param {number}  [options.delay]       The delay between attempts.
 * @param {boolean} [options.single]      Whether or not to return a single element or an array of elements.
 * @return {Promise<HTMLElement|false>} The found element(s) or `false` if the element was not found.
 */
const waitForElement = async (selector, { single = true, maxAttempts = 10, delay = 300 } = {}) => {
  for (let attempts = 0; attempts < maxAttempts; attempts++) {
    const element = single ? document.querySelector(selector) : document.querySelectorAll(selector);
    if (element && (single ? element : element.length > 0)) {
      return element;
    }

    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  return false;
};

/**
 * Helper function to update a stat element.
 *
 * @param {Element} statsContainer The container element for stats.
 * @param {string}  statClass      The class name of the stat to update.
 * @param {number}  newValue       The new value for the stat.
 * @param {number}  currentValue   The current value of the stat in the setup.
 * @param {boolean} isPercent      Whether the stat is shown as a percentage.
 */
const updateTrapStat = (statsContainer, statClass, newValue, currentValue, isPercent = false) => {
  const statElement = statsContainer.querySelector(`.campPage-trap-itemBrowser-item-stat.${statClass}`);
  if (!statElement) {
    return;
  }

  const valueElement = statElement.querySelector('.value span');
  if (!valueElement) {
    return;
  }

  statElement.classList.remove('better', 'worse');

  if ('number' !== typeof newValue) {
    valueElement.innerText = newValue;
    return;
  }

  valueElement.innerText = `${newValue.toLocaleString('en-US')}${isPercent ? '%' : ''}`;

  // Compare as numbers, the formatted string would compare as NaN.
  if ('number' === typeof currentValue && !Number.isNaN(currentValue)) {
    if (currentValue < newValue) {
      statElement.classList.add('better');
    } else if (currentValue > newValue) {
      statElement.classList.add('worse');
    }
  }
};

/**
 * Update the stats display.
 *
 * @param {Element} selector The element to update.
 * @param {Object}  pbStats  The stats to update with.
 */
const updateTrapStatsDisplay = (selector, pbStats) => {
  const stats = selector.querySelector('.campPage-trap-itemBrowser-item-statContainer');
  if (!stats) {
    return;
  }

  const currentSetup = getUserSetupDetails();
  if (!currentSetup) {
    return;
  }

  if (pbStats.power !== undefined) {
    updateTrapStat(stats, 'power', pbStats.power, currentSetup.base.power);
  }

  if (pbStats.luck !== undefined) {
    updateTrapStat(stats, 'luck', pbStats.luck, currentSetup.base.luck);
  }

  if (pbStats.powerBonus !== undefined) {
    updateTrapStat(stats, 'powerBonus', pbStats.powerBonus, currentSetup.base.powerBonus, true);
  }

  if (pbStats.attractionBonus !== undefined) {
    // The setup stores attraction bonus as a fraction, but the display uses a percentage.
    updateTrapStat(stats, 'attraction_bonus', pbStats.attractionBonus, Math.round(currentSetup.base.attractionBonus * 100), true);
  }

  if (pbStats.cheeseEffect !== undefined) {
    updateTrapStat(stats, 'cheese_effect', pbStats.cheeseEffect, currentSetup.base.cheeseEffect);
  }
};

export {
  createPopup,
  escapeHtml,
  make,
  makeButton,
  makeElement,
  makeLink,
  replaceOrAppend,
  replaceTextInElement,
  makeFavoriteButton,
  makeTooltip,
  makePage,
  makeMhButton,
  makeMathButton,
  makeMathButtons,
  fillQuantityOnClick,
  toEscapedJSON,
  makeProgressLogLink,
  waitForElement,
  updateTrapStatsDisplay,
};
