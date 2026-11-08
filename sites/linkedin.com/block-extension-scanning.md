# <img src="../../site-icons/linkedin.com.ico" width="24" height="24" alt=""> LinkedIn: Block extension scanning

## Summary

LinkedIn constantly scans your browser for installed extensions, and reports
back what it finds. (Open the DevTools console and you'll see a constant stream
of errors logged while it's probing for thousands of extensions.)

Why do they do this? Who knows. But it's creepy and invasive.
And we can block it.

This script blocks two scanning mechanisms:

* Probes for known extensions, which try loading `chrome-extension://...`
  links. Every failed probe logs an error in the console.
* A scan of the page DOM for any links to extension files, detecting
  changes injected by extensions.

With those scans blocked, no extensions are found or reported to LinkedIn,
and the console errors stop.

LinkedIn has other device fingerprinting (canvas, WebGL, fonts and so on)
not affected by this script. They're part of LinkedIn's anti-abuse checks, and
blocking them risks extra captchas or blocked actions.

## Visible changes

* No `chrome-extension://invalid/` errors in the DevTools console on
  LinkedIn.
* Nothing changes on the page itself.

## Implementation

### What we observed

* **Where the scanner lives:** a webpack module (module 29424 as of
  2026-11) in a lazy-loaded chunk of LinkedIn's Ember app, registered
  through the `webpackChunk_ember_auto_import_` global. The module is
  LinkedIn's anti-abuse feature collector
  (`AbuseFeaturesCollectionCoordinator`), with device fingerprinting
  alongside the extension scan.
* **Which frame:** on the feed, which is LinkedIn's newer app, the Ember
  app and the scanner load in a hidden same-site iframe,
  `www.linkedin.com/preload/`. On older Ember pages, such as news
  stories, they load in the top page.
* **Exports** we replace: `fetchExtensions` and
  `fireExtensionDetectedEvents`, which `fetch`
  `chrome-extension://<id>/<file>` for each of about 4,900 `{id, file}`
  entries and send the found IDs as an `AedEvent` tracking event, and
  `fireSpectroscopyEvent`, which walks the DOM for
  `chrome-extension://` URLs and sends them as a `SpectroscopyEvent`.
* LinkedIn's own code also wraps `window.fetch`, so a non-native
  `fetch` is normal on the page.

### What we assume stays stable

* The chunk-list global name, `webpackChunk_ember_auto_import_`.
* The export name `fireExtensionDetectedEvents`, which we use to find
  the module. Module ids and chunk URLs change between builds, so we
  don't use them.
* Webpack 5's chunk format (`[ids, {id: factory}]`) and its
  `require.d(exports, getters)` way of defining exports.

### How we modify the page

* The script runs at `document-start` in every `www.linkedin.com`
  frame (no `@noframes`), in the page's world through `unsafeWindow`.
  Outside Chrome it does nothing, since LinkedIn only scans in Chrome.
* **Chunk hook:** it creates the chunk-list array if needed and makes
  its `push` an accessor that hands out a patching wrapper:
  - Before webpack's runtime loads, the wrapper is around
    `Array.prototype.push`, and the runtime binds it as its parent.
  - Each loader a runtime sets gets its own wrapper. A second runtime
    on the same global then chains to the first rather than to itself.
  - If the runtime already set its loader before the script started,
    the hook wraps that loader instead of replacing it.
  - Patching looks for the marker in each module factory's source and
    wraps that factory, handing it a `require` proxy whose `d` swaps
    the three exports for no-ops. Callers get an empty list, and no
    events are sent. Modules that only import the scanner also match
    the source check, but the swap (and its log line) happens only in
    the module that defines the exports.
* **Fetch backstop:** `fetch` of any `chrome-extension:` URL rejects at
  once with `TypeError: Failed to fetch`, the same error a missing
  extension gives, without a network request. It only covers `fetch`:
  a probe by XHR or an image load would get through.
* `window.blockExtScan.state` (in the script's sandbox) records whether
  the scanner was patched in that frame and how many fetches were
  blocked.
