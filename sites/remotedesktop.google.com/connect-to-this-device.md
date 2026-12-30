# <img src="../../site-icons/remotedesktop.google.com.png" width="24" height="24" alt=""> Chrome Remote Desktop: Allow connecting to this device

## Summary

Chrome Remote Desktop's Remote Access page lets you connect to the computers
under **Remote devices**, but not to the one under **This device**. That blocks
you from connecting to alternate desktops running on the same machine.

This script makes the computer under **This device** a link that starts a
connection, just like ones for remote devices.

## Visible changes

* Clicking the icon, name or status under "This device" connects to that
  computer.
* The card is highlighted when the mouse is over the link.

## Implementation

### What the page does

* Each remote device is a `[data-entry-key="id:<host ID>"]` element, containing
  a link to `./access/session/<host ID>` (relative to the page's `<base>`).
* This device is in `#local-host`. Its card has the name, but no host ID or
  link.
  - `[jsname="cpP12"]` is the card.
  - `[jsname="ihllYc"]` is the host name in it.
  - The card's first child holds the icon, name and status. The edit and
    delete buttons are in a sibling.
  - The card appears only when the page can talk to the Chrome Remote Desktop
    host on this computer. Otherwise `#local-host` shows setup instructions,
    and this computer is listed as a remote device.
* The page gets the host list with a `fetch` to
  `/_/RemotingUi/data/batchexecute?rpcids=PTh6kb`. The response covers all the
  account's hosts. In each host's array, item 0 is the host ID and item 2 is
  the name.

### What we assume stays stable

* The selectors, RPC ID (`PTh6kb`) and array positions above.
* The page requests the list with `fetch`, after the script starts.
* The host list includes this device, under the name its card shows.

### How the script works

* It runs at `document-start` and wraps the page's `fetch`, to read the host
  list from the page's own request. It makes no requests itself.
* A `MutationObserver` waits for this device's card, and restores the link if
  the page redraws the card.
* It finds the host that has the card's name and isn't listed as a remote
  device. If there isn't exactly one, it adds no link.
* It remembers the host ID it found, and uses that if the name stops matching.
  This covers a rename, when the host list may still have the old name.
* It wraps the card's first child in a link to the host's session URL.
