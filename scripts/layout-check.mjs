// Header/layout check across widths. Usage: node scripts/layout-check.mjs [url ...]   (default: / and /ar/)
// Reports overflow, brand-name visibility, header height, motion control absence, h1 size and Tab order.
// Starts `astro preview` on 4340 (unless BASE_URL is set) and stops it. Exits 1 on any failure.
import { chromium } from 'playwright';
import { open, startPreview, waitUp, launchChromium } from './_lib.mjs';

const urls = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/ar/'];
const widths = [320, 390, 768, 1100, 1440];
let failures = 0;
const fail = (msg) => {
  failures++;
  console.log('  FAIL', msg);
};

const server = startPreview();
let code = 0;
try {
  await waitUp();
  const browser = await launchChromium(chromium);
  for (const url of urls) {
    for (const w of widths) {
      const { ctx, page, errors } = await open(browser, url, { w, h: 844 });
      const info = await page.evaluate(() => {
        const de = document.documentElement;
        const vw = de.clientWidth;
        const header = document.querySelector('[data-site-header]');
        const name = document.querySelector('.brand-name');
        const nr = name?.getBoundingClientRect();
        const lh = name ? parseFloat(getComputedStyle(name).lineHeight) || parseFloat(getComputedStyle(name).fontSize) * 1.5 : 0;
        const over = [...header.querySelectorAll('.bar > *, .actions > *')]
          .filter((e) => e.getClientRects().length)
          .filter((e) => {
            const r = e.getBoundingClientRect();
            return r.left < -0.5 || r.right > vw + 0.5;
          })
          .map((e) => e.className || e.tagName);
        return {
          scrollWidth: de.scrollWidth,
          clientWidth: vw,
          nameText: name?.textContent?.trim(),
          nameVisible: !!nr && nr.width > 0 && nr.height > 0 && getComputedStyle(name).visibility !== 'hidden',
          nameLines: nr ? Math.round(nr.height / lh) : 0,
          nameClipped: name ? name.scrollWidth > name.clientWidth + 1 : true,
          headerH: Math.round(header.getBoundingClientRect().height),
          over,
          navWrapped: [...document.querySelectorAll('.primary a')].some((a) => a.getClientRects().length && a.getBoundingClientRect().height > 48),
          toggles: document.querySelectorAll('[data-motion-toggle], .motion-toggle').length,
          h1: getComputedStyle(document.querySelector('h1')).fontSize,
        };
      });
      // Tab order of the header controls.
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.keyboard.press('Tab'); // skip link
      const order = [];
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press('Tab');
        const t = await page.evaluate(() => {
          const e = document.activeElement;
          if (!e || !e.closest('[data-site-header]')) return null;
          if (e.matches('.brand')) return 'brand';
          if (e.matches('.primary a')) return 'nav';
          if (e.matches('.hire')) return 'hire';
          if (e.closest('.bar-lang-m')) return 'mobile-switcher';
          if (e.matches('[data-lang-switch]')) return 'switcher';
          if (e.matches('[data-menu-btn]')) return 'menu';
          if (e.matches('[data-theme-toggle]')) return 'theme';
          return e.getAttribute('aria-label') || e.tagName.toLowerCase();
        });
        if (t === null) break;
        order.push(t);
      }
      const collapsed = order.reduce((acc, t) => (acc.at(-1)?.[0] === t ? (acc.at(-1)[1]++, acc) : [...acc, [t, 1]]), []).map(([t, n]) => (n > 1 ? `${t}x${n}` : t));
      console.log(`${url} @${w}: scroll ${info.scrollWidth}/${info.clientWidth}, name "${info.nameText}" lines=${info.nameLines}, header ${info.headerH}px, h1 ${info.h1}, toggles ${info.toggles}`);
      console.log(`  tab: ${collapsed.join(' > ')}`);
      if (info.scrollWidth > info.clientWidth) fail('horizontal overflow');
      if (!info.nameVisible || info.nameLines !== 1 || info.nameClipped) fail('brand name hidden, wrapped or clipped');
      if (info.over.length) fail(`header children outside viewport: ${info.over.join(', ')}`);
      if (info.navWrapped) fail('a nav link wraps onto two lines');
      if (info.toggles !== 0) fail('motion toggle present');
      if (errors.length) fail(`console errors: ${errors.join(' | ')}`);
      const desktop = w >= 1100;
      const expect = desktop ? ['brand', 'nav x7', 'hire', 'switcher'] : ['brand'];
      const has = (t) => order.includes(t);
      if (!has('brand')) fail('brand not in tab order');
      if (desktop) {
        const navCount = order.filter((t) => t === 'nav').length;
        const i = (t) => order.indexOf(t);
        if (navCount !== 7) fail(`expected 7 nav stops, got ${navCount}`);
        if (!(i('brand') < i('nav') && order.lastIndexOf('nav') < i('hire') && i('hire') < i('switcher') && i('switcher') < order.length - 1)) {
          fail(`desktop order should be ${expect.join(', ')}, then theme`);
        }
      } else {
        // Below 1100px the bar holds exactly: brand (name), the compact AR/EN switcher, theme, menu.
        // Hire me and the desktop switcher stay unfocusable in the bar (they live in the menu panel).
        if (has('hire') || has('switcher')) fail('hire/desktop switcher focusable in the bar below 1100px');
        if (!has('menu')) fail('menu button not in tab order');
        if (order.join() !== 'brand,mobile-switcher,theme,menu') fail(`mobile order should be brand, mobile-switcher, theme, menu; got ${order.join(', ')}`);
      }
      await ctx.close();
    }
  }
  await browser.close();
  console.log(failures ? `${failures} failure(s)` : 'layout check passed');
  if (failures) code = 1;
} catch (e) {
  console.log('ERROR', e);
  code = 1;
} finally {
  server?.kill();
}
process.exit(code);
