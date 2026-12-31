// Tests for classes-default-filters.user.js.
//
// These tests need a Peloton Members login in the persistent profile.
// Run the browser launcher in one terminal and leave it running:
//
//     scripts/open-browser.sh https://members.onepeloton.com/classes/strength
//
// Log in once (the profile dir persists the session). Then in a
// second terminal:
//
//     pnpm test

import path from 'node:path';
import { test, expect, failIfLoggedOut, LOGINS } from '../../test/fixtures.js';

const SCRIPT_PATH = path.join(import.meta.dirname, 'classes-default-filters.user.js');

const EXPECTED_DIFFICULTY = encodeURIComponent(
  JSON.stringify(['intermediate', 'advanced']));
const EXPECTED_HAS_WORKOUT = encodeURIComponent(JSON.stringify(['false']));

// Match a category-tab anchor for a given slug. The same /classes/<slug>
// path also appears in class-card links (with `classId=…`); we exclude
// those so we get the nav tab.
function tabSelector(slug) {
  return `a[href^="/classes/${slug}"]:not([href*="classId="])`;
}

// Read the rewritten href on a visible category tab, asserting that
// it carries both filter params. Returns the href so individual tests
// can do further checks.
async function readTabHref(page, slug) {
  const tab = page.locator(tabSelector(slug)).first();
  await expect(tab).toBeVisible();
  const href = await tab.getAttribute('href');
  expect(href).toMatch(new RegExp(`difficulty_level=${EXPECTED_DIFFICULTY}`));
  expect(href).toMatch(new RegExp(`has_workout=${EXPECTED_HAS_WORKOUT}`));
  return href;
}

test.describe('peloton classes default filters', () => {
  // The script reads its saved config from GM storage at init, so
  // without stubs `GM_getValue` throws and the whole IIFE aborts —
  // no observer, no href rewriting, every test here failing on an
  // unrewritten href. Seeding nothing is what we want: with no saved
  // config the script falls back to HARDCODED_DEFAULTS, which is
  // what EXPECTED_DIFFICULTY / EXPECTED_HAS_WORKOUT below encode.
  test.beforeEach(async ({ page, loadUserscript }) => {
    failIfLoggedOut(page, LOGINS.peloton);
    await loadUserscript(SCRIPT_PATH);
  });

  test('rewrites category-tab hrefs to embed filter params', async ({ page }) => {
    await page.goto('https://members.onepeloton.com/classes/strength');
    // The tabs render asynchronously after hydration; the
    // MutationObserver in the userscript picks them up on its next
    // animation frame. waitFor handles either ordering.
    for (const slug of ['strength', 'yoga', 'cardio', 'stretching']) {
      await readTabHref(page, slug);
    }
  });

  test('does not rewrite class-detail links (those with classId)', async ({ page }) => {
    await page.goto('https://members.onepeloton.com/classes/strength');
    // Wait for the listings to render so class-card anchors exist.
    await expect(page.locator('a[href*="classId="]').first()).toBeVisible({ timeout: 15000 });
    const detailHrefs = await page.$$eval('a[href*="classId="]',
      els => els.map(e => e.getAttribute('href')));
    expect(detailHrefs.length).toBeGreaterThan(0);
    // None of them should carry our filter params — those are for
    // category-level listings, not single-class overlays.
    for (const h of detailHrefs) {
      expect(h).not.toMatch(/difficulty_level=/);
      expect(h).not.toMatch(/has_workout=/);
    }
  });

  test('clicking a category tab lands on the filtered URL', async ({ page }) => {
    await page.goto('https://members.onepeloton.com/classes/strength');
    await readTabHref(page, 'yoga'); // ensures rewrite has happened
    // The click handler is capture-phase + location.assign — that
    // triggers a full navigation. Wait for the URL to update.
    await Promise.all([
      page.waitForURL(/\/classes\/yoga\?.*difficulty_level=/, { timeout: 15000 }),
      page.locator(tabSelector('yoga')).first().click(),
    ]);
    const url = page.url();
    expect(url).toMatch(new RegExp(`difficulty_level=${EXPECTED_DIFFICULTY}`));
    expect(url).toMatch(new RegExp(`has_workout=${EXPECTED_HAS_WORKOUT}`));
  });

  test('Stretching (no Difficulty section) still loads with has_workout filter', async ({ page }) => {
    // Stretching's Filter dialog has no Difficulty section. Peloton
    // silently ignores `difficulty_level` for this category but
    // honours `has_workout`, so the filter-count badge should read
    // "1" once the page is loaded.
    await page.goto('https://members.onepeloton.com/classes/strength');
    await readTabHref(page, 'stretching');
    await Promise.all([
      page.waitForURL(/\/classes\/stretching\?.*has_workout=/, { timeout: 15000 }),
      page.locator(tabSelector('stretching')).first().click(),
    ]);
    // Filter button shows a count badge once filters are active.
    // The badge mounts when the classes API call returns, so allow
    // some time.
    const badge = page.locator(
      'button[data-test-id="filterButton"] [data-test-id="filterCount"],' +
      ' button[data-test-id="mobileFilterButton"] [data-test-id="filterCount"]'
    ).first();
    await expect(badge).toBeVisible({ timeout: 15000 });
    await expect(badge).toHaveText('1');
  });

  // A filter's value in the page's address, or null.
  const param = (page, name) => new URL(page.url()).searchParams.get(name);

  test('Bookmarks opens with the default filters, and Search with those but not bookmarked', async ({ page }) => {
    await page.goto('https://members.onepeloton.com/classes/strength');
    await readTabHref(page, 'yoga');
    await page.locator('[data-test-id="bookmarkLink"]').click();
    await page.waitForURL(/\/classes\/all.*has_workout=/);
    expect(param(page, 'is_favorite_ride')).toBe('["true"]');
    expect(param(page, 'difficulty_level')).toBe('["intermediate","advanced"]');

    await readTabHref(page, 'yoga');
    await page.locator('[data-test-id="searchLink"]').click();
    await expect.poll(() => param(page, 'is_favorite_ride')).toBe(null);
    expect(new URL(page.url()).pathname).toMatch(/^\/classes\/all\/?$/);
    expect(param(page, 'difficulty_level')).toBe('["intermediate","advanced"]');
    expect(param(page, 'has_workout')).toBe('["false"]');
  });

  test('the home page\'s Hiking and All tiles open filtered lists', async ({ page }) => {
    const tiles = {
      hiking: page.locator('[data-test-id="fitnessDisciplinePortalCard"]', { hasText: /^Hiking$/ }),
      all: page.locator('[data-test-id="allFitnessDisciplinesCard"]'),
    };
    for (const [slug, tile] of Object.entries(tiles)) {
      await page.goto('https://members.onepeloton.com/home');
      await tile.click();
      await page.waitForURL(new RegExp(`/classes/${slug}/?\\?.*has_workout=`));
      expect(param(page, 'difficulty_level')).toBe('["intermediate","advanced"]');
    }
  });

  test('new defaults replace the old ones in links already on the page', async ({ page, gm }) => {
    // On the Bookmarks list, whose own filter isn't saved as a default.
    await page.goto('https://members.onepeloton.com/classes/all?' +
      new URLSearchParams({ is_favorite_ride: '["true"]', duration: '["1800"]' }));
    await readTabHref(page, 'yoga');
    expect(await gm.fireMenu('Peloton filters: set defaults for all class types')).toBe(true);
    const yogaQuery = async () => Object.fromEntries(new URLSearchParams(
      (await page.locator(tabSelector('yoga')).first().getAttribute('href')).split('?')[1]));
    await expect.poll(yogaQuery).toEqual({ duration: '["1800"]' });
    expect(await gm.fireMenu('Peloton filters: reset all saved defaults')).toBe(true);
    await expect.poll(yogaQuery).toEqual({
      difficulty_level: '["intermediate","advanced"]', has_workout: '["false"]',
    });
  });
});
