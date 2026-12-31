// Spec for no-click-nav.user.js, on made-up pages at example.test.
//
// The script's label sits in a closed shadow root, which Playwright's
// locators can't reach, so `inLabel` reads it over CDP (Chrome DevTools
// Protocol): `DOM.getDocument` with `pierce` lists closed shadow roots too.
//
// The countdowns run in real time. Playwright's fake clock
// (`page.clock`) only reaches the page's own scripts, and this one runs
// in the isolated world (`@inject-into content`).

import path from 'node:path';

import { tempBrowserTest as test, expect } from '../../test/fixtures.js';

const SCRIPT = path.join(import.meta.dirname, 'no-click-nav.user.js');
const ORIGIN = 'https://example.test';

const pageHtml = (title) => `<!DOCTYPE html><html><head><title>${title}</title></head>
<body style="margin:0">
  <h1>${title}</h1>
  <p><a id="to-two" href="/two" style="display:inline-block;padding:20px">Go to two</a></p>
  <p id="plain" style="padding:20px">Plain text</p>
</body></html>`;

const NO_LABEL = 'The script\'s label is not on the page';

// Runs `fn` on the script's shadow root and returns its result.
async function inLabel(page, fn) {
  const cdp = await page.context().newCDPSession(page);
  try {
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
    const find = (n) => {
      if (n.nodeName === 'SM-NO-CLICK-NAV') return n.shadowRoots?.[0];
      for (const c of n.children ?? []) { const hit = find(c); if (hit) return hit; }
      return undefined;
    };
    const shadow = find(root);
    if (!shadow) throw new Error(NO_LABEL);
    const { object } = await cdp.send('DOM.resolveNode', { backendNodeId: shadow.backendNodeId });
    const { result } = await cdp.send('Runtime.callFunctionOn', {
      objectId: object.objectId, functionDeclaration: fn, returnByValue: true,
    });
    return result.value;
  } finally {
    await cdp.detach();
  }
}

// '' until the script has added its label, so a poll goes on waiting.
const badgeText = (page) =>
  inLabel(page, 'function () { return this.getElementById("badge").textContent; }')
    .catch((err) => { if (err.message === NO_LABEL) return ''; throw err; });

async function hoverBack(page) {
  const box = await inLabel(page, `function () {
    const r = this.getElementById('back').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }`);
  await page.mouse.move(box.x, box.y);
}

// Waits for the label's text to match, checking often, since each second
// of a countdown shows only briefly.
const expectBadge = (page) => expect.poll(() => badgeText(page), { intervals: [50] });

// Longer than a hover countdown, to show that a canceled one is over.
const PAST_HOVER_MS = 2500;

test.describe('no-click-nav', () => {
  test.beforeEach(async ({ page, loadUserscript, gm }) => {
    await page.route(/^https?:\/\/example\.test\//, (route) => {
      const name = new URL(route.request().url()).pathname.slice(1) || 'home';
      return route.fulfill({ contentType: 'text/html', body: pageHtml(name) });
    });
    await loadUserscript(SCRIPT, { url: `${ORIGIN}/one` });
    await page.goto(`${ORIGIN}/one`);
    // It's a manual script (@run-at context-menu), so it waits to be run.
    expect(await badgeText(page)).toBe('');
    await gm.runScript();
    await expectBadge(page).toContain('Hover a link 2s');
    await page.mouse.move(400, 400);
  });

  test('hovering a link for 2s follows it', async ({ page, reports }) => {
    await page.hover('#to-two');
    await expectBadge(page).toBe(`Following ${ORIGIN}/two in 2s`);
    await expectBadge(page).toBe(`Following ${ORIGIN}/two in 1s`);
    expect(page.url()).toBe(`${ORIGIN}/one`);
    await page.waitForURL(`${ORIGIN}/two`);
    expect(reports.errors()).toEqual([]);
  });

  test('moving off the link cancels the countdown', async ({ page }) => {
    await page.hover('#to-two');
    await expectBadge(page).toContain('in 2s');
    await page.hover('#plain');
    await expectBadge(page).toContain('Hover a link 2s');
    await page.waitForTimeout(PAST_HOVER_MS);
    expect(page.url()).toBe(`${ORIGIN}/one`);
  });

  test('a link scrolled under a still mouse is followed only once the mouse moves', async ({ page }) => {
    // Room to scroll, with the mouse 200px above the link.
    await page.evaluate(() => {
      document.body.style.paddingTop = '300px';
      document.body.style.height = '3000px';
    });
    const box = await page.locator('#to-two').boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2 - 200;
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, 200);
    await expect.poll(() => page.evaluate(() => document.querySelector('#to-two').matches(':hover'))).toBe(true);
    await page.waitForTimeout(PAST_HOVER_MS);
    expect(page.url()).toBe(`${ORIGIN}/one`);
    await page.mouse.move(x + 3, y);
    await expectBadge(page).toBe(`Following ${ORIGIN}/two in 2s`);
    await page.waitForURL(`${ORIGIN}/two`);
  });

  test('hovering Back goes back, and moving off it cancels', async ({ page, gm }) => {
    await page.goto(`${ORIGIN}/two`);
    await gm.runScript();
    await expectBadge(page).toContain('Hover a link 2s');
    await hoverBack(page);
    await expectBadge(page).toBe('Going back in 2s');
    await page.mouse.move(400, 400);
    await expectBadge(page).toContain('Hover a link 2s');
    await page.waitForTimeout(PAST_HOVER_MS);
    expect(page.url()).toBe(`${ORIGIN}/two`);

    await hoverBack(page);
    await expectBadge(page).toBe('Going back in 2s');
    await page.waitForURL(`${ORIGIN}/one`);
  });

  test('Alt-C follows the hovered link after 3s, even off the link', async ({ page }) => {
    await page.hover('#to-two');
    await page.keyboard.press('Alt+c');
    await expectBadge(page).toBe(`Following ${ORIGIN}/two in 3s`);
    // A key's countdown survives moving off the link.
    await page.hover('#plain');
    await expectBadge(page).toBe(`Following ${ORIGIN}/two in 1s`);
    await page.waitForURL(`${ORIGIN}/two`);
  });

  test('Alt-B goes back after 3s', async ({ page, gm }) => {
    await page.goto(`${ORIGIN}/two`);
    await gm.runScript();
    await expectBadge(page).toContain('Hover a link 2s');
    await page.keyboard.press('Alt+b');
    await expectBadge(page).toBe('Going back in 3s');
    await page.waitForURL(`${ORIGIN}/one`);
  });

  test('Alt-L asks for a URL and opens it after 3s', async ({ page }) => {
    let offered = '';
    page.once('dialog', async (dialog) => {
      offered = dialog.defaultValue();
      await dialog.accept('example.test/three');
    });
    await page.keyboard.press('Alt+l');
    // With no hovered link, the prompt offers the current URL.
    await expect.poll(() => offered).toBe(`${ORIGIN}/one`);
    // A URL without a scheme gets http:// added.
    await expectBadge(page).toBe('Opening http://example.test/three in 3s');
    // Cancelling the prompt does nothing.
    page.once('dialog', (dialog) => dialog.dismiss());
    await page.keyboard.press('Alt+l');
    await page.waitForURL('http://example.test/three');
  });
});
