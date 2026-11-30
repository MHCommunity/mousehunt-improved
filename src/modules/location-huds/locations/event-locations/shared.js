/**
 * Update the countdown tooltip.
 *
 * @param {string} selector The selector to update.
 */
const updateDateTooltip = (selector) => {
  const tooltip = document.querySelector(selector);
  if (!tooltip) {
    return;
  }

  if (tooltip.getAttribute('data-changed')) {
    return;
  }

  tooltip.classList.add('bottom');
  tooltip.classList.remove('top');
  tooltip.setAttribute('data-changed', 'true');
};

/**
 * Space out the numbers in an element's text.
 *
 * @param {HTMLElement} element The element to update.
 */
const spaceNumbers = (element) => {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  if (!textNodes.length) {
    return;
  }

  for (const node of textNodes) {
    node.nodeValue = node.nodeValue.replaceAll(/(\d+)/g, ' $1 ');
  }

  textNodes[0].nodeValue = textNodes[0].nodeValue.trimStart();
  textNodes.at(-1).nodeValue = textNodes.at(-1).nodeValue.trimEnd();
};

/**
 * Update the date elements in the date tooltip.
 *
 * @param {string} remainingSelector The selector for the remaining element.
 * @param {string} textSelector      The selector for the text element.
 */
const updateDateDates = (remainingSelector, textSelector = false) => {
  const badge = document.querySelector(remainingSelector);
  if (badge) {
    if (badge.getAttribute('data-changed')) {
      return;
    }

    spaceNumbers(badge);
    badge.setAttribute('data-changed', 'true');
  }

  if (!textSelector) {
    return;
  }

  const tooltip = document.querySelector(textSelector);
  if (tooltip) {
    if (tooltip.getAttribute('data-changed')) {
      return;
    }

    spaceNumbers(tooltip);
    tooltip.setAttribute('data-changed', 'true');
  }
};

export { updateDateTooltip, updateDateDates };
