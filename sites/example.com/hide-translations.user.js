// ==UserScript==
// @name         example.com: Hide translated text
// @namespace    https://github.com/jshute96/userscripts
// @version      1.0.0
// @description  Removes the copies of the page's text in other languages, keeping only the one in your browser's language.
// @author       Jeff Shute <jshute@gmail.com>
// @license      MIT
// @match        https://example.com/*
// @match        http://example.com/*
// @run-at       document-end
// @noframes
// @icon         https://raw.githubusercontent.com/jshute96/userscripts/main/sites/example.com/example-icon.png
// @require      https://raw.githubusercontent.com/jshute96/userscripts/main/sites/example.com/installed-list.js
// ==/UserScript==

(function () {
  'use strict';

  const log = (...args) => console.log('[hide translations]', ...args);
  log('init');

  // The page's s.js gives every copy of the paragraph a lang, and
  // moves the one in the browser's language (English when none match)
  // ahead of the others. Keep the first copy and remove the rest.
  const translations = document.querySelectorAll('body > p[lang] ~ p[lang]');
  for (const p of translations) p.remove();
  log(`removed ${translations.length} translated paragraphs`);
  jshuteAddInstalledScript('hide-translations.user.js', 'hides the translated copies of the page text');
})();
