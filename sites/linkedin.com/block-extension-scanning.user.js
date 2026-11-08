// ==UserScript==
// @name         LinkedIn: Block extension scanning
// @namespace    https://github.com/jshute96/userscripts
// @version      1.0.0
// @description  LinkedIn constantly scans your browser for installed extensions, and reports them to LinkedIn. This script blocks that.
// @author       Jeff Shute <jshute@gmail.com>
// @license      MIT
// @match        https://www.linkedin.com/*
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

(function () {
  'use strict';

  // No @noframes: LinkedIn runs the scanner in a hidden same-site
  // iframe (www.linkedin.com/preload/), not the top page.
  const where = unsafeWindow.top === unsafeWindow ? '' : ' (' + location.pathname + ' frame)';
  const log = (...args) => console.log('[block-ext-scan]' + where, ...args);

  // LinkedIn only scans in Chrome (it checks the user agent the same
  // way). Elsewhere, leave the page alone: in Firefox, a sandboxed
  // script's functions assigned to the page need exportFunction.
  if (!navigator.userAgent.includes('Chrome')) {
    log('not Chrome, so LinkedIn does no extension scan; doing nothing');
    return;
  }

  // The page's own window: the patches have to replace the globals that
  // LinkedIn's code sees, not the ones in this script's sandbox.
  const page = unsafeWindow;

  // Webpack's chunk list for LinkedIn's Ember build, which loads the
  // module holding the extension scanner.
  const CHUNK_GLOBAL = 'webpackChunk_ember_auto_import_';
  // Exports of the scanner module. Matching on these names, not the
  // module id or chunk URL, survives rebuilds.
  const SCANNER_MARKER = 'fireExtensionDetectedEvents';

  const state = {
    scannerPatched: false,
    extensionFetchesBlocked: 0,
  };
  window.blockExtScan = { state };   // for debugging with eval

  // --- Extension probes: chrome-extension:// fetches -----------------

  const isExtensionUrl = (url) => /^chrome-extension:/i.test(url);

  function requestUrl(input) {
    if (typeof input === 'string') return input;
    if (input instanceof page.URL) return input.href;
    if (input instanceof page.Request) return input.url;
    return String(input);
  }

  const origFetch = page.fetch;
  page.fetch = function (input, init) {
    const url = requestUrl(input);
    if (isExtensionUrl(url)) {
      if (state.extensionFetchesBlocked++ === 0) {
        log('blocked an extension probe:', url, '(counting the rest in blockExtScan.state)');
      }
      // The same error a fetch to a missing extension gives.
      return page.Promise.reject(new page.TypeError('Failed to fetch'));
    }
    return origFetch.call(this, input, init);
  };

  // --- Extension scanner module: neuter its exports -----------------

  // The scanner module has two detectors: the probe list above, and a
  // scan of the page for chrome-extension:// URLs that extensions put
  // there. The fetch block above can't stop the second, so replace both
  // with no-ops as the module defines its exports.
  const patchedFactories = new WeakSet();

  function noopExports(defs) {
    const replacements = {
      fetchExtensions: () => async () => [],
      fireExtensionDetectedEvents: () => async () => {},
      fireSpectroscopyEvent: () => () => {},
    };
    const out = { ...defs };
    for (const [name, getter] of Object.entries(replacements)) {
      if (name in out) out[name] = getter;
    }
    return out;
  }

  function patchFactory(factory, id) {
    const patched = function (module, exports, require) {
      // Hand the module a require whose `d` (webpack's "define exports")
      // swaps in the no-ops. A module that only imports the scanner also
      // matches the source check, but never defines these exports.
      const req = new Proxy(require, {
        get(target, key, receiver) {
          if (key === 'd') {
            return (exp, defs) => {
              if (!(SCANNER_MARKER in defs)) return target.d(exp, defs);
              state.scannerPatched = true;
              log('disabled the extension scanner (webpack module ' + id + ')');
              return target.d(exp, noopExports(defs));
            };
          }
          return Reflect.get(target, key, receiver);
        },
      });
      return factory.call(this, module, exports, req);
    };
    patchedFactories.add(patched);
    return patched;
  }

  function patchChunk(chunk) {
    const modules = Array.isArray(chunk) ? chunk[1] : null;
    if (!modules || typeof modules !== 'object') return;
    for (const id of Object.keys(modules)) {
      const factory = modules[id];
      if (typeof factory !== 'function' || patchedFactories.has(factory)) continue;
      let src;
      try {
        src = Function.prototype.toString.call(factory);
      } catch (e) {
        continue;
      }
      if (!src.includes(SCANNER_MARKER)) continue;
      modules[id] = patchFactory(factory, id);
    }
  }

  // Webpack's runtime reads the chunk list's `push`, binds it as the
  // "parent" push, then replaces `push` with its own loader. Chunks
  // call `push` to register. Make `push` an accessor that hands out a
  // patching wrapper: around Array push at first, and around each
  // loader that's set later. Each wrapper keeps its own target, so a
  // runtime that binds the current wrapper as its parent chains to the
  // one before it rather than to itself.
  function hookChunkList() {
    let list = page[CHUNK_GLOBAL];
    if (!Array.isArray(list)) {
      list = [];
      page[CHUNK_GLOBAL] = list;
    }
    // Chunks already registered: patching helps only if the runtime
    // hasn't installed them yet.
    list.forEach(patchChunk);

    const wrapPush = (target) => function (...chunks) {
      chunks.forEach(patchChunk);
      return target.apply(this, chunks);
    };
    // If the runtime got here first (a late start), keep its loader.
    const own = Object.getOwnPropertyDescriptor(list, 'push');
    let current = wrapPush(own && typeof own.value === 'function' ? own.value : Array.prototype.push);
    Object.defineProperty(list, 'push', {
      configurable: true,
      get() { return current; },
      set(fn) { current = wrapPush(fn); },
    });
  }

  hookChunkList();
  log('init');
})();
