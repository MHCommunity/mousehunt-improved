// Leave room for the dialog frame at both edges of the window.
const viewportGap = 20;

/**
 * Position a popup relative to its backdrop, accounting for the current page scroll.
 *
 * @param {HTMLElement} popup The game's popup.
 * @param {number}      top   The top edge in viewport coordinates.
 */
const setPopupPageTop = (popup, top) => {
  popup.style.setProperty('--mh-improved-popup-page-top', `${top - popup.parentElement.getBoundingClientRect().top}px`);
};

/**
 * Center the rendered view once, before any extra sections arrive. The game reuses
 * #overlayPopup, so keep the anchor on the view it replaces with each new dialog.
 *
 * @param {HTMLElement|null} view The rendered dialog content.
 */
const anchorPopup = (view) => {
  const popup = view?.closest('#overlayPopup');
  if (!popup || view.dataset.mhPopupTop) {
    return;
  }

  const top = Math.max(viewportGap, Math.round((window.innerHeight - popup.offsetHeight) / 2));
  view.dataset.mhPopupTop = top;
  setPopupPageTop(popup, top);
};

export { anchorPopup, setPopupPageTop, viewportGap };
