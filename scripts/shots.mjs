// Settled screenshots of both languages into <review>/bilingual/screenshots/ (file names carry the locale key, e.g. home-ar-390-light.png).
//  - home en/ar: fold + full page at every viewport (light); dark at 390 and 1440
//  - one case study per language, both 404s: 390 and 1440, light and dark
//  - mobile menu open (en/ar, light and dark), and the Arabic Skills/Contact/Experience sections at 320 and 390
import { join } from 'node:path';
import { chromium } from 'playwright';
import { pages, open, settle, startPreview, waitUp, reviewDir, launchChromium, viewports } from './_lib.mjs';

const dir = reviewDir('screenshots');
const heightFor = (w) => (w >= 1100 ? 900 : w >= 768 ? 1024 : 844);
const server = startPreview();
let code = 0;
let n = 0;

// Chromium's fullPage capture restarts CSS animations mid-capture (edges undrawn, bars at scaleX(0)).
// Capture the full page in the site's reduced-motion rendering instead, where every diagram, bar and
// packet sits at its designed rest position.
async function full(page, file) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => document.documentElement.classList.remove('motion-ready'));
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(dir, file), fullPage: true });
  n++;
}

try {
  await waitUp();
  const browser = await launchChromium(chromium);
  const jobs = [];
  for (const p of pages) {
    if (p.kind === 'home') {
      for (const w of viewports) for (const theme of ['light', 'dark']) if (theme === 'light' || w === 390 || w === 1440) jobs.push({ p, w, theme, fold: true });
    } else if (p.kind === '404' || p.key === 'lloyds' || p.key === 'lloyds-ar') {
      for (const w of [390, 1440]) for (const theme of ['light', 'dark']) jobs.push({ p, w, theme, fold: false });
    }
  }
  for (const { p, w, theme, fold } of jobs) {
    const { ctx, page } = await open(browser, p.url, { theme, w, h: heightFor(w) });
    await settle(page);
    if (fold) {
      await page.screenshot({ path: join(dir, `${p.key}-${w}-${theme}-fold.png`) });
      n++;
    }
    await full(page, `${p.key}-${w}-${theme}.png`);
    await ctx.close();
  }
  // Mobile menu open.
  for (const p of pages.filter((x) => x.kind === 'home')) {
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await open(browser, p.url, { theme, w: 390, h: 844 });
      await page.click('[data-menu-btn]');
      await page.waitForTimeout(400);
      await page.screenshot({ path: join(dir, `${p.key}-390-menu-open-${theme}.png`) });
      n++;
      await ctx.close();
    }
  }
  // Arabic sections for bidi review at the narrowest widths.
  for (const w of [320, 390]) {
    const { ctx, page } = await open(browser, '/ar/', { w, h: 844 });
    await settle(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => document.documentElement.classList.remove('motion-ready'));
    for (const id of ['skills', 'contact', 'experience']) {
      await page.locator(`#${id}`).screenshot({ path: join(dir, `home-ar-${w}-section-${id}.png`) });
      n++;
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`wrote ${n} screenshots to ${dir}`);
} catch (e) {
  console.log('ERROR', e);
  code = 1;
} finally {
  server?.kill();
}
process.exit(code);
