// Shared Playwright fixtures for userscript tests.
//
// The manager's half comes from SourceMonkey's development harness
// (`sourcemonkey/harness`): a script is prepared with the extension's
// own install pipeline (header validation, `@match`, `@require` with
// the local `lib/` overrides, `@grant` bindings) and injected into the
// page behind its real prelude and GM runtime, with a Node host
// standing in for the service worker. So `GM_*` calls work, the header
// decides where the script runs, and a script's errors are reported
// against it. See docs/harness-guide.md in the SourceMonkey repo.
//
// What this file adds is the browser policy: we do NOT launch the
// browser through Playwright. Google detects the automation flags and
// blocks sign-in when launchPersistentContext is used. Instead,
// Chromium runs with a debugging port (scripts/open-browser.sh, which
// the first spec that needs it starts if it isn't running), the user
// logs in to test sites once, and it keeps running. Tests connect over
// CDP and reuse the existing authenticated context.
//
// A spec that needs no login (it serves saved pages, or its site
// works logged out and doesn't block a hidden browser) imports
// `tempBrowserTest` instead. That uses the harness's own browser: a
// hidden Chromium with SourceMonkey loaded, launched per Playwright
// worker and closed after the run. `--headed` shows it. TEMP_BROWSER=1
// (`pnpm test:temp`) runs every spec that way.
//
// Tests import from this file rather than `sourcemonkey/harness`
// directly:
//
//     import { test, expect } from '../../test/fixtures.js';
//     import { tempBrowserTest as test, expect } from '../../test/fixtures.js';
//
// Workflow:
//
//     # once: open the browser and log in to the test sites
//     scripts/open-browser.sh https://feedly.com
//     # then, with it running (or it's started for you)
//     pnpm test
//
//     # or all specs in throwaway browsers, with no browser to start first
//     pnpm test:temp

import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { chromium } from '@playwright/test';
import { hasSourceMonkey, test as harnessTest } from 'sourcemonkey/harness';
import { LOGIN_PAGE_GRACE_MS } from './logins.js';

export { LOGINS } from './logins.js';

export const REPO_ROOT = path.resolve(import.meta.dirname, '..');

// The collection a script belongs to: the nearest directory above it
// with a script_manifest.json. A sibling collection's specs import
// these fixtures too, and their scripts' `lib/` is their own.
function findCollectionRoot(file) {
  if (!file) return REPO_ROOT;
  let dir = path.dirname(path.resolve(file));
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'script_manifest.json'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  return REPO_ROOT;
}

// Port 9255 is this repo's own, so tests don't hit the wrong browser.
// Not 9222 (the usual CDP port, which many tools use) or 9233 (sm-dev's
// default). Keep it in sync with scripts/open-browser.sh. Override via
// PLAYWRIGHT_CDP if needed.
export const CDP_ENDPOINT = process.env.PLAYWRIGHT_CDP || 'http://127.0.0.1:9255';
export const TEMP_BROWSER = process.env.TEMP_BROWSER === '1';

// Forward in-page console output to the test runner. Userscripts log
// with `[name]` prefixes for debugging; surfacing these in test output
// makes failures much easier to diagnose.
function forwardConsole(page) {
  page.on('console', msg => {
    const text = msg.text();
    // Skip the site's own noisy info logs unless they hint at an
    // error; keep anything from a userscript-style `[name]` tag.
    if (/^\[[^\]]+\]/.test(text) || msg.type() === 'error') {
      console.log(`  page-${msg.type()}: ${text}`);
    }
  });
  page.on('pageerror', err => {
    console.log(`  page-error: ${err.message}`);
  });
}

// Whether something answers CDP at the endpoint.
async function cdpUp() {
  try {
    const res = await fetch(`${CDP_ENDPOINT}/json/version`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

// Starts the test browser if it isn't running, and installs
// SourceMonkey in it if it's missing. The script reports what it did.
// The browser it starts outlives the worker and the run, and the next
// run reuses it.
async function openTestBrowser() {
  try {
    const { stdout } = await promisify(execFile)(
      'bash', [path.join(REPO_ROOT, 'scripts/open-browser.sh')], { timeout: 45000 });
    console.log(stdout.trim());
  } catch (err) {
    throw new Error(`scripts/open-browser.sh failed.\n${err.stdout ?? ''}${err.stderr || err.message}`);
  }
}

// Checks for SourceMonkey once per worker, before its tests, so a
// missing extension doesn't look like every test being broken.
// PLAYWRIGHT_CDP names a browser of the user's own, which isn't changed.
async function ensureSourceMonkey(browser) {
  const context = browser.contexts()[0];
  // The `context` fixture reports a missing context.
  if (!context || await hasSourceMonkey(context)) return;
  if (!process.env.PLAYWRIGHT_CDP) {
    await openTestBrowser();
    // The script succeeds without turning on a disabled copy.
    if (await hasSourceMonkey(context)) return;
  }
  const command = `pnpm sm-dev --existing-browser --browser ${CDP_ENDPOINT} manager`;
  throw new Error(
    `SourceMonkey is not installed, or is turned off, in the test browser at ${CDP_ENDPOINT}.\n` +
    `Install it with \`${command} install\`, or turn it on with \`${command} enable\`. ` +
    'Or use `pnpm test:temp` for a throwaway browser with no logins.'
  );
}

// The message for each page now on a sign-in page. The `page` fixture
// prints it if the test fails, since a failed `expect` shows it only at
// the end of its call log, or not at all if it gave up first.
const loggedOutReasons = new WeakMap();

/** The message for a test that needs a login, for an entry of `LOGINS`. */
export function loggedOutMessage({ site, url }) {
  return `Not logged in to ${site} in the test browser. ` +
    `Log in with \`scripts/open-browser.sh ${url}\`, then run the test again.`;
}

/**
 * Makes a test fail quickly, saying so, if its page ends up on a
 * site's sign-in page. Otherwise it would wait out its timeouts for
 * things that only a logged-in page has. Call it before the first
 * goto, with an entry of `LOGINS` (logins.js).
 */
export function failIfLoggedOut(page, login) {
  const { loginUrl } = login;
  const reason = loggedOutMessage(login);
  let timer;
  page.on('framenavigated', (frame) => {
    if (frame !== page.mainFrame()) return;
    // Another call's sign-in page isn't this one's to clear.
    if (timer) {
      clearTimeout(timer);
      timer = undefined;
      loggedOutReasons.delete(page);
    }
    if (!loginUrl.test(frame.url())) return;
    loggedOutReasons.set(page, reason);
    // Whatever the test is waiting for on the page fails with this reason.
    timer = setTimeout(() => page.close({ reason }).catch(() => {}), LOGIN_PAGE_GRACE_MS);
  });
  page.on('close', () => clearTimeout(timer));
}

// The user-launched browser, for the default mode.
const sharedBrowser = {
  // Connect to the user-launched Chromium over CDP, starting it first
  // if it isn't running. We never close it — that would discard the
  // manual login.
  browser: [async ({}, use) => {
    // Done here rather than before the run, so a run of temp-browser
    // specs opens no window.
    if (!process.env.PLAYWRIGHT_CDP && !await cdpUp()) await openTestBrowser();
    let browser;
    try {
      browser = await chromium.connectOverCDP(CDP_ENDPOINT);
    } catch (err) {
      throw new Error(
        `Could not connect to Chromium at ${CDP_ENDPOINT}.\n` +
        (process.env.PLAYWRIGHT_CDP ? 'Start the browser PLAYWRIGHT_CDP names first, or set' : 'Or set') +
        ` TEMP_BROWSER=1 for a throwaway browser with no logins (\`pnpm test:temp\`).\n` +
        `Original error: ${err.message}`
      );
    }
    await ensureSourceMonkey(browser);
    await use(browser);
    // For a CDP-attached browser, browser.close() only severs the
    // CDP connection — the underlying Chromium process keeps
    // running. So this *is* the disconnect call; the user's
    // manually-launched session and login state are preserved.
    await browser.close();
  }, { scope: 'worker' }],

  // Reuse the persistent context that the manual launch already
  // created. CDP exposes it as the first context on the browser.
  context: async ({ browser }, use) => {
    const contexts = browser.contexts();
    if (contexts.length === 0) {
      throw new Error('No browser context found over CDP. Is the browser fully started?');
    }
    await use(contexts[0]);
    // Don't close the context — it's the user's persistent profile.
  },
};

// The harness's `loadUserscript`, with the script's collection root
// (plus this repo as a fallback localRoot) so a `@require` for `lib/x.js`
// reads the local `lib/x.js`, exactly as SourceMonkey does when the
// collection is installed as a directory. Also prints what the script
// reports — started, skipped with the rule that missed, threw — the
// way the console forwarding above prints its logs.
async function loadUserscriptFixture({ loadUserscript, host }, use) {
  host.on('start', (r) => console.log(`  script-start: ${r.name} on ${r.url}`));
  host.on('skip', (r) => console.log(`  script-skipped: ${r.name} on ${r.url}: ${r.reason}`));
  host.on('script-error', (r) => console.log(`  script-error: ${r.name}: ${r.message}`));
  await use((file, options = {}) => {
    const collectionRoot = findCollectionRoot(file);
    const localRoots = collectionRoot !== REPO_ROOT ? [REPO_ROOT] : [];
    return loadUserscript(file, { collectionRoot, localRoots, ...options });
  });
}

// The harness opens a fresh page for each test and closes it after,
// with the tabs the test opened (a script's GM_openInTab, say), which
// keeps injected scripts page-scoped.
const page = async ({ page }, use, testInfo) => {
  forwardConsole(page);
  await use(page);
  const reason = loggedOutReasons.get(page);
  if (reason && testInfo.status !== testInfo.expectedStatus) console.log(`  ${reason}`);
};

// In the harness's own browser.
export const tempBrowserTest = harnessTest.extend({
  page,
  loadUserscript: loadUserscriptFixture,
});

// In the user-launched browser. Playwright runs the two kinds of spec
// in separate workers, since their worker fixtures differ.
const sharedBrowserTest = harnessTest.extend({
  ...sharedBrowser,
  page,
  loadUserscript: loadUserscriptFixture,
});

export const test = TEMP_BROWSER ? tempBrowserTest : sharedBrowserTest;

export { expect } from '@playwright/test';
