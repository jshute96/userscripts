#!/usr/bin/env node
//
// Checks that the test browser is logged in to the sites whose specs
// need it (test/logins.js), starting the browser if it isn't running.
// Leaves a tab open on the sign-in page of each site that needs a login.
//
// See HELP below for the usage.

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { CDP_ENDPOINT } from '../test/fixtures.js';
import { LOGIN_PAGE_GRACE_MS, LOGINS } from '../test/logins.js';

const CHECK_TIMEOUT_MS = 20000;

// Loads the site's page in a new tab, and returns how it ended up:
// 'in', 'out' or 'unknown'. The tab stays open unless it's logged in.
async function check(context, { url, loginUrl, loggedIn, loggedOut, loginPage }) {
  const alreadyOpen = context.pages().some((p) => loginUrl.test(p.url()));
  const page = await context.newPage();
  // A failed load ends up as 'unknown' below.
  await page.goto(url, { waitUntil: 'commit', timeout: CHECK_TIMEOUT_MS }).catch(() => {});
  const deadline = Date.now() + CHECK_TIMEOUT_MS;
  let onLoginSince = null;
  while (Date.now() < deadline) {
    if (loginUrl.test(page.url())) {
      onLoginSince ??= Date.now();
      if (Date.now() - onLoginSince >= LOGIN_PAGE_GRACE_MS) {
        // One sign-in tab per site is enough, and the first may have
        // something typed in it.
        if (alreadyOpen) await page.close();
        return 'out';
      }
    } else {
      onLoginSince = null;
      // It can throw if the page navigates meanwhile.
      if (await page.locator(loggedIn).first().isVisible().catch(() => false)) {
        await page.close();
        return 'in';
      }
      if (loggedOut && await page.locator(loggedOut).first().isVisible().catch(() => false)) {
        if (alreadyOpen) await page.close();
        else await page.goto(loginPage, { waitUntil: 'commit' }).catch(() => {});
        return 'out';
      }
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  return 'unknown';
}

const optInNames = Object.keys(LOGINS).filter((n) => LOGINS[n].optIn);
const HELP = `Usage: scripts/check-logins.js [<site>...]

Checks that the test browser is logged in to the sites whose tests need
it. Starts the browser if it isn't running, and leaves the sign-in page
open for each site that needs a login.

Sites (default: all):
${Object.entries(LOGINS).map(([n, { site, optIn }]) =>
    `  ${n.padEnd(10)}${site}${optIn ? ` (only if ${optIn}=1 is set)` : ''}`).join('\n')}

Options:
  -h, --help  Show this help

Environment:
${optInNames.map((n) => `  ${LOGINS[n].optIn}=1`.padEnd(20) + `Check ${LOGINS[n].site} too`).join('\n')}
  PLAYWRIGHT_CDP    Check the browser at this URL instead of the test browser

Exits with 1 if any site needs a login or couldn't be checked.`;

const names = process.argv.slice(2);
if (names.includes('--help') || names.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}
const badOption = names.find((n) => n.startsWith('-'));
if (badOption) {
  console.error(`Unknown option: ${badOption}. Use --help to see the usage.`);
  process.exit(2);
}
const unknownNames = names.filter((n) => !Object.hasOwn(LOGINS, n));
if (unknownNames.length > 0) {
  console.error(`Unknown site: ${unknownNames.join(', ')}. The sites are: ${Object.keys(LOGINS).join(', ')}.`);
  process.exit(2);
}

const chosen = (names.length > 0 ? names : Object.keys(LOGINS)).map((n) => LOGINS[n]);
const isOn = ({ optIn }) => !optIn || process.env[optIn] === '1';
const sites = chosen.filter(isOn);
for (const { site, optIn } of chosen.filter((c) => !isOn(c))) {
  console.log(`Skipping ${site}, whose specs are off by default. Set ${optIn}=1 to check it.`);
}
if (sites.length === 0) process.exit(0);

if (!process.env.PLAYWRIGHT_CDP) {
  try {
    execFileSync(path.join(import.meta.dirname, 'open-browser.sh'), { stdio: 'inherit' });
  } catch {
    process.exit(1); // The script reported why.
  }
  console.log();
}

const browser = await chromium.connectOverCDP(CDP_ENDPOINT);
const results = await Promise.all(sites.map(async (login) => ({ ...login, state: await check(browser.contexts()[0], login) })));
// This only disconnects. The browser and its tabs stay open.
await browser.close();

const LABELS = { in: 'Logged in', out: 'Needs a login', unknown: "Couldn't tell" };
for (const { site, state } of results) console.log(`${site.padEnd(16)}${LABELS[state]}`);

const out = results.filter((r) => r.state === 'out');
const unknown = results.filter((r) => r.state === 'unknown');
if (out.length > 0) {
  console.log(`\nLog in to ${out.map((r) => r.site).join(', ')} in the test browser. The sign-in pages are open there.`);
}
if (unknown.length > 0) {
  console.log(`\nCheck ${unknown.map((r) => r.site).join(', ')} in the test browser. The pages are open there.`);
}
process.exit(out.length + unknown.length > 0 ? 1 : 0);
