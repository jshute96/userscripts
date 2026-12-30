// ==UserScript==
// @name         Chrome Remote Desktop: Allow connecting to this device
// @namespace    https://github.com/jshute96/userscripts
// @version      1.0.0
// @description  Makes the computer under "This device" a clickable link that starts a remote session, just like the computers under "Remote devices".
// @author       Jeff Shute <jshute@gmail.com>
// @license      MIT
// @match        https://remotedesktop.google.com/*
// @run-at       document-start
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  const LINK_CLASS = 'jshute-connect-this-device';
  const STYLE_ATTR = 'data-jshute-connect-this-device';
  const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  const HOST_LIST_RPC = 'PTh6kb';

  const log = (...args) => console.log('[connect device]', ...args);

  // Hosts from the page's latest host list response: [{ id, name }].
  let hosts = [];
  // This device's host ID, once found.
  let localHostId = null;
  let updateTimer = null;
  let lastProblem = null;

  // The response has a `)]}'` prefix, then lines of JSON separated by
  // lengths. The host list is JSON inside a string inside one of those.
  function parseHosts(text) {
    for (const line of text.split('\n')) {
      if (!line.startsWith('[') || !line.includes(HOST_LIST_RPC)) continue;
      const entry = JSON.parse(line).find(
        (e) => e[0] === 'wrb.fr' && e[1] === HOST_LIST_RPC);
      if (!entry || !entry[2]) continue;
      return (JSON.parse(entry[2])[0] || [])
        .map((host) => ({ id: host[0], name: host[2] }))
        .filter((host) => UUID.test(host.id) && host.name);
    }
    return null;
  }

  function watchHostList() {
    const originalFetch = unsafeWindow.fetch;
    unsafeWindow.fetch = function (...args) {
      const result = originalFetch.apply(this, args);
      const url = String(args[0]?.url || args[0]);
      if (url.includes('/batchexecute') && url.includes(HOST_LIST_RPC)) {
        result
          .then((response) => response.clone().text())
          .then((text) => {
            const found = parseHosts(text);
            if (!found) {
              log('host list response had no host list');
              return;
            }
            hosts = found;
            log(`found ${hosts.length} hosts in the host list`);
            scheduleUpdate();
          })
          .catch((error) => log('could not read the host list:', error));
      }
      return result;
    };
  }

  // Logs a problem once, rather than on each page change.
  function logProblem(message) {
    if (message !== lastProblem) log(message);
    lastProblem = message;
  }

  function findLocalHostId(name) {
    // Skip hosts listed under "Remote devices", since another computer
    // can have the same name.
    const matches = hosts.filter((host) => host.name === name &&
      !document.querySelector(`[data-entry-key="id:${host.id}"]`));
    if (matches.length === 1) localHostId = matches[0].id;
    // After a rename, the host list may still have the old name, so use
    // the ID found earlier.
    return localHostId;
  }

  function update() {
    updateTimer = null;
    const card = document.querySelector('#local-host [jsname="cpP12"]');
    const nameElement = card?.querySelector('[jsname="ihllYc"]');
    const name = nameElement?.textContent.trim();
    if (!name || !hosts.length) return;

    const link = card.querySelector(`.${LINK_CLASS}`);
    const hostId = findLocalHostId(name);
    if (!hostId) {
      logProblem('no single host in the host list matches this device');
      return;
    }

    // Relative to the page's <base>, as in the page's own links.
    const href = `./access/session/${hostId}`;
    if (link) {
      if (link.getAttribute('href') !== href) link.setAttribute('href', href);
      if (link.title !== `Connect to ${name}`) link.title = `Connect to ${name}`;
      return;
    }

    // The part of the card with the icon, name and status, beside the
    // edit and delete buttons.
    const main = [...card.children].find((child) => child.contains(nameElement));
    if (!main) {
      logProblem('could not find the part of the card to link');
      return;
    }
    addStyle();
    const newLink = document.createElement('a');
    newLink.className = LINK_CLASS;
    newLink.href = href;
    newLink.title = `Connect to ${name}`;
    main.before(newLink);
    newLink.append(main);
    lastProblem = null;
    log('linked this device to its session URL');
  }

  function addStyle() {
    if (document.querySelector(`style[${STYLE_ATTR}]`)) return;
    const style = document.createElement('style');
    style.setAttribute(STYLE_ATTR, '');
    style.textContent = `
      .${LINK_CLASS} {
        grid-column: 1 / 3;
        width: 100%;
        color: inherit;
        text-decoration: none;
      }
      /* The card's parent, which also holds a progress bar below the card. */
      #local-host div:has(> [jsname="cpP12"] > .${LINK_CLASS}:hover) {
        background-color: var(--element-hover-color);
      }
    `;
    document.head.append(style);
  }

  function scheduleUpdate() {
    if (updateTimer === null) updateTimer = setTimeout(update, 100);
  }

  log('init');
  watchHostList();
  new MutationObserver(scheduleUpdate)
    .observe(document, { childList: true, subtree: true, characterData: true });
})();
