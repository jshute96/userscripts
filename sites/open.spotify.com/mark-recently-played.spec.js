// Tests marking played tracks, and the notice shown when the user has to
// fix something on last.fm. Spotify's page and last.fm's responses are
// both made up here, so no login or network is needed.

import { tempBrowserTest as test, expect } from '../../test/fixtures.js';

const SCRIPT = 'sites/open.spotify.com/mark-recently-played.user.js';
const PLAYLIST_URL = 'https://open.spotify.com/playlist/test';

const html = (body, title = 'test') =>
  `<!DOCTYPE html><html><head><title>${title}</title></head><body>${body}</body></html>`;

const spotifyRow = (title, artist) => `
  <div role="row"><div data-testid="tracklist-row">
    <a data-testid="internal-track-link">${title}</a>
    <a href="/artist/1">${artist}</a>
  </div></div>`;

const scrobble = (title, artist, hoursAgo) => `
  <tr class="chartlist-row">
    <td class="chartlist-name"><a title="${title}">${title}</a></td>
    <td class="chartlist-artist"><a title="${artist}">${artist}</a></td>
    <td><input name="timestamp" value="${Math.floor(Date.now() / 1000) - hoursAgo * 3600}"></td>
  </tr>`;

const CHALLENGE = html('', 'Client Challenge');
const LOGGED_OUT = html('<p>Welcome</p>');

// last.fm's home page and library page in each state.
const LASTFM = {
  challenge: () => ({ home: CHALLENGE, library: CHALLENGE }),
  challengeWithErrorStatus: () => ({ home: CHALLENGE, library: CHALLENGE, status: 403 }),
  challengeOnPage2: () => ({
    home: html('<a class="auth-link" href="/user/testuser">testuser</a>'),
    library: html(`<table>${scrobble('Played Song', 'Band', 2)}</table>`),
    page2: CHALLENGE,
  }),
  loggedOut: () => ({ home: LOGGED_OUT, library: LOGGED_OUT }),
  privateHistory: () => ({
    home: html('<a class="auth-link" href="/user/testuser">testuser</a>'),
    library: LOGGED_OUT,
  }),
  working: () => ({
    home: html('<a class="auth-link" href="/user/testuser">testuser</a>'),
    // The second row is past the 7-day limit, which ends the fetch.
    library: html(`<table>${scrobble('Played Song', 'Band', 2)}${scrobble('Old Song', 'Band', 200)}</table>`),
  }),
};

// Opens the playlist with last.fm in the given state. Returns helpers to
// change that state, count requests, and act as if the user came back to
// the tab.
async function setup({ page, loadUserscript, gm }, initialState) {
  let state = initialState;
  let requests = 0;
  await gm.interceptRequests((request) => {
    requests++;
    const details = JSON.stringify(request);
    const pages = state === 'serverError' ? { home: '', library: '', status: 500 } : LASTFM[state]();
    let text = details.includes('/library') ? pages.library : pages.home;
    if (pages.page2 && /page=(?!1\b)/.test(details)) text = pages.page2;
    return {
      kind: 'load',
      response: {
        status: pages.status ?? 200, statusText: '', responseText: text, response: text,
        responseHeaders: '', responseURL: '', finalUrl: '',
      },
    };
  });
  await page.route(PLAYLIST_URL, (route) => route.fulfill({
    contentType: 'text/html',
    body: html(spotifyRow('Played Song - Remastered', 'Band')
      + spotifyRow('Old Song', 'Band') + spotifyRow('New Song', 'Band')),
  }));
  await loadUserscript(SCRIPT);
  await page.goto(PLAYLIST_URL);
  return {
    notice: page.locator('#recent-plays-notice'),
    marked: page.locator('[data-recent-plays]'),
    requests: () => requests,
    setState: (newState) => { state = newState; },
    returnToTab: (newState = state) => {
      state = newState;
      return page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    },
  };
}

// The script logs each failure once it has handled it.
const waitForFailure = (page) => page.waitForEvent('console',
  (message) => message.text().includes('failed to load last.fm history'));

test('marks tracks played in the past week', async ({ page, loadUserscript, gm, reports }) => {
  const { notice, marked } = await setup({ page, loadUserscript, gm }, 'working');
  await expect(marked).toHaveCount(1);
  await expect(marked).toContainText('Played Song');
  await expect(marked).toHaveAttribute('title', 'Played on last.fm 2 hours ago');
  await expect(notice).toHaveCount(0);
  expect(reports.errors()).toEqual([]);
});

test('shows a notice for each last.fm problem, until a fetch works', async ({ page, loadUserscript, gm, reports }) => {
  const { notice, marked, returnToTab } = await setup({ page, loadUserscript, gm }, 'challenge');
  await expect(notice).toContainText('needs to check your browser');
  await expect(notice.getByRole('link')).toHaveAttribute('href', 'https://www.last.fm/');

  await returnToTab('loggedOut');
  await expect(notice).toContainText('Log in to last.fm in this browser');

  await returnToTab('privateHistory');
  await expect(notice).toContainText('No plays are visible for last.fm user testuser');

  await returnToTab('working');
  await expect(marked).toHaveCount(1);
  await expect(notice).toHaveCount(0);
  expect(reports.errors()).toEqual([]);
});

test('a closed notice stays closed while the problem is the same', async ({ page, loadUserscript, gm }) => {
  const { notice, returnToTab } = await setup({ page, loadUserscript, gm }, 'challenge');
  await notice.getByRole('button', { name: 'Close' }).click();
  await expect(notice).toHaveCount(0);

  const failure = waitForFailure(page);
  await returnToTab();
  await failure;
  await expect(notice).toHaveCount(0);

  await returnToTab('loggedOut');
  await expect(notice).toContainText('Log in to last.fm');
});

test('a closed notice still clears the notice for another problem', async ({ page, loadUserscript, gm }) => {
  const { notice, returnToTab } = await setup({ page, loadUserscript, gm }, 'challenge');
  await notice.getByRole('button', { name: 'Close' }).click();
  await returnToTab('loggedOut');
  await expect(notice).toContainText('Log in to last.fm');
  await returnToTab('challenge');
  await expect(notice).toHaveCount(0);
});

test('a bot check with an error status shows the notice', async ({ page, loadUserscript, gm }) => {
  const { notice } = await setup({ page, loadUserscript, gm }, 'challengeWithErrorStatus');
  await expect(notice).toContainText('needs to check your browser');
});

test('a bot check on a later page shows the notice and keeps the plays found', async ({ page, loadUserscript, gm }) => {
  const { notice, marked } = await setup({ page, loadUserscript, gm }, 'challengeOnPage2');
  await expect(notice).toContainText('needs to check your browser');
  await expect(marked).toHaveCount(1);
});

test('retries when the window gets focus after a last.fm problem', async ({ page, loadUserscript, gm }) => {
  const { notice, marked, setState } = await setup({ page, loadUserscript, gm }, 'loggedOut');
  await expect(notice).toBeVisible();
  setState('working');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(marked).toHaveCount(1);
  await expect(notice).toHaveCount(0);
});

test('a server error shows no notice', async ({ page, loadUserscript, gm }) => {
  const failure = waitForFailure(page);
  const { notice, requests } = await setup({ page, loadUserscript, gm }, 'serverError');
  await failure;
  expect(requests()).toBe(1);
  await expect(notice).toHaveCount(0);
});
