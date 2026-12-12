// ==UserScript==
// @name        🐭️ MouseHunt Improved
// @description Enhance MouseHunt with a cleaner, more useful UI, sorted maps, drop rates, plenty of customization options, dark mode, and more. Please only use this when the extension is not available.
// @version     0.108.2
// @license     MIT
// @author      bradp
// @namespace   bradp
// @match       https://www.mousehuntgame.com/*
// @icon        https://i.mouse.rip/mh-improved/icon-64.png
// @run-at      document-end
// @grant       none
// @require     https://unpkg.com/mousehunt-improved@0.108.2/dist/mousehunt-improved.min.js
// ==/UserScript==
//
if ('undefined' === typeof mhui) {
  console.error('MouseHunt Improved failed to load. Check that unpkg.com is not being blocked, or reinstall from https://greasyfork.org/en/scripts/465139-mousehunt-improved');
}
