// ==UserScript==
// @name         example.com: Error on load
// @namespace    https://github.com/jshute96/userscripts
// @version      1.0.3
// @description  Test fixture: throws an unhandled error during initial injection.
// @author       Jeff Shute <jshute@gmail.com>
// @license      MIT
// @match        https://example.com/*
// @match        http://example.com/*
// @run-at       document-idle
// @grant        none
// @noframes
// @icon         https://raw.githubusercontent.com/jshute96/userscripts/main/sites/example.com/example-icon.png
// @require      https://raw.githubusercontent.com/jshute96/userscripts/main/sites/example.com/installed-list.js
// ==/UserScript==

(function () {
  'use strict';

  const TAG = '[error load]';
  console.log(TAG, 'init');

  jshuteAddInstalledScript('error-on-load.user.js', 'throws during init');

  throw new Error('error-on-load: intentional failure during init');
})();
