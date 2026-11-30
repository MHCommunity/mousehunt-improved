import { addStyles, makeElement, onNavigation, onRender } from '@utils';

import emotes from './emotes.json';

/**
 * Replace emotes with images in the text.
 *
 * @param {string} text The text to replace emotes in.
 *
 * @return {string} The text with emotes replaced with images.
 */
const replaceInText = (text) => {
  const regex = new RegExp(`:(${Object.keys(emotes).join('|')}):`, 'g');
  text = text.replace(regex, (match, emote) => {
    return `<img class="emote" src="${emotes[emote]}" alt=":${emote}:" title=":${emote}:" width="20" height="20">`;
  });

  return text;
};

/**
 * Replace emotes with images in the text nodes of an element.
 *
 * @param {HTMLElement} element The element to replace emotes in.
 */
const replaceInElement = (element) => {
  const regex = new RegExp(`:(${Object.keys(emotes).join('|')}):`, 'g');
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }

  nodes.forEach((node) => {
    const text = node.nodeValue;
    const matches = [...text.matchAll(regex)];
    if (!matches.length) {
      return;
    }

    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    matches.forEach((match) => {
      if (match.index > lastIndex) {
        fragment.append(text.slice(lastIndex, match.index));
      }

      const img = makeElement('img', 'emote');
      img.src = emotes[match[1]];
      img.alt = `:${match[1]}:`;
      img.title = `:${match[1]}:`;
      img.width = 20;
      img.height = 20;
      fragment.append(img);

      lastIndex = match.index + match[0].length;
    });

    if (lastIndex < text.length) {
      fragment.append(text.slice(lastIndex));
    }

    node.replaceWith(fragment);
  });
};

/**
 * Initialize the module.
 */
export default () => {
  addStyles('.emote { vertical-align: bottom; }', 'emotes');

  onRender({
    group: 'MessageBoardView',
    layout: 'layout',
    after: true,
    callback: (data, results) => {
      return replaceInText(results);
    },
  });

  onNavigation(
    () => {
      const messages = document.querySelectorAll('.messageBoardView-message-body');
      messages.forEach(replaceInElement);
    },
    {
      page: 'hunterprofile',
    }
  );
};
