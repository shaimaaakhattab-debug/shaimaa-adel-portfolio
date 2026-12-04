// Regression test: moving keyboard focus into the sticky header must not scroll the page.
// `scroll-padding-top` on <html> keeps anchor targets and focused page content clear of the sticky header. The
// browser applied the same padding to the header's own controls, treated them as covered by the header and scrolled
// the page up when one of them took focus.
// The test also checks the behaviour the fix must keep: section links still land below the pinned header, and focus
// inside page content is still scrolled clear of the header.
// Usage: node scripts/header-focus-scroll.mjs [--chromium-only]   (needs `npm run build`; preview on PORT, default 4340)
import { chromium, firefox, webkit } from 'playwright';
import { launchChromium, open, startPreview, waitUp } from './_lib.mjs';

const engines = process.argv.includes('--chromium-only') ? { chromium } : { chromium, firefox, webkit };
const cases = [
  { url: '/', hash: '#skills', w: 1440 },
  { url: '/ar/', hash: '#skills', w: 1440 },
  { url: '/', hash: '#experience', w: 1100 },
  { url: '/ar/', hash: '#leadership', w: 1100 },
  { url: '/', hash: '#projects', w: 390 },
  { url: '/ar/', hash: '#projects', w: 390 },
];
const TOLERANCE = 2;

let pass = 0;
let fail = 0;
const check = (ok, name, detail = '') => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' ' + detail : ''}`);
};

// Wait until scrollY has not changed for about 300ms (smooth scrolling is on), then return it. Polled from Node,
// because headless browsers can throttle in-page timers and requestAnimationFrame to about once a second.
async function settled(page) {
  let last = await page.evaluate(() => Math.round(scrollY));
  for (let same = 0, i = 0; same < 6 && i < 100; i++) {
    await new Promise((r) => setTimeout(r, 50));
    const y = await page.evaluate(() => Math.round(scrollY));
    same = y === last ? same + 1 : 0;
    last = y;
  }
  return last;
}
const focusInfo = (page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    const label = (a?.getAttribute?.('aria-label') || a?.textContent || a?.tagName || '').trim().replace(/\s+/g, ' ');
    return { header: Boolean(a?.closest?.('[data-site-header]')), label: label.slice(0, 24) };
  });

// Press `key` until focus enters the header, then walk every header control. Returns the largest scroll change
// caused by a single key press that moved focus to a header control.
async function walkHeader(page, key, max) {
  let controls = 0;
  let maxDelta = 0;
  let where = '';
  for (let i = 0; i < max; i++) {
    const before = await settled(page);
    await page.keyboard.press(key);
    const after = await settled(page);
    const info = await focusInfo(page);
    if (!info.header) {
      if (controls) break;
      continue;
    }
    controls++;
    const d = Math.abs(after - before);
    if (d > maxDelta) {
      maxDelta = d;
      where = info.label;
    }
  }
  return { controls, maxDelta, where };
}

const server = startPreview();
try {
  await waitUp();
  for (const [name, engine] of Object.entries(engines)) {
    const browser = name === 'chromium' ? await launchChromium(engine) : await engine.launch();
    const tab = 'Tab';
    for (const c of cases) {
      const tag = `${name} ${c.url}${c.hash} @${c.w}`;
      const id = c.hash.slice(1);
      const { ctx, page } = await open(browser, c.url + c.hash, { w: c.w, h: 900 });
      await settled(page);

      // 1. Sticky header and section links are unchanged: the header is pinned and the target lands just below it.
      const land = await page.evaluate((id) => {
        const h = document.querySelector('[data-site-header]').getBoundingClientRect();
        return { top: Math.round(document.getElementById(id).getBoundingClientRect().top), headerTop: Math.round(h.top), headerBottom: Math.round(h.bottom) };
      }, id);
      check(land.headerTop === 0 && land.top >= land.headerBottom && land.top <= land.headerBottom + 40, `${tag} section lands below the pinned header`, JSON.stringify(land));

      // 2. Tab from the start of the document through every header control: the page must not move.
      await page.evaluate(() => {
        const s = document.createElement('span');
        s.tabIndex = -1;
        document.body.prepend(s);
        s.focus({ preventScroll: true });
        s.addEventListener('blur', () => s.remove(), { once: true });
      });
      const fwd = await walkHeader(page, tab, 20);
      check(fwd.controls > 0 && fwd.maxDelta <= TOLERANCE, `${tag} Tab into header keeps scroll position`, `controls=${fwd.controls} maxDelta=${fwd.maxDelta}${fwd.where ? ` at "${fwd.where}"` : ''}`);

      // 2b. Script focus (element.focus(), as assistive tools and Playwright do) on each visible header control.
      let scriptMax = 0;
      let scriptWhere = '';
      const n = await page.evaluate(() => {
        const els = [...document.querySelectorAll('[data-site-header] a[href], [data-site-header] button')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
        els.forEach((e, i) => (e.dataset.headerProbe = String(i)));
        return els.length;
      });
      for (let i = 0; i < n; i++) {
        await page.evaluate((id) => document.getElementById(id).focus({ preventScroll: true }), id);
        await page.evaluate((id) => {
          document.documentElement.style.scrollBehavior = 'auto';
          document.getElementById(id).scrollIntoView();
          document.documentElement.style.scrollBehavior = '';
        }, id);
        const before = await settled(page);
        const label = await page.evaluate((i) => {
          const e = document.querySelector(`[data-header-probe="${i}"]`);
          e.focus();
          return (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24);
        }, i);
        const d = Math.abs((await settled(page)) - before);
        if (d > scriptMax) {
          scriptMax = d;
          scriptWhere = label;
        }
      }
      check(n > 0 && scriptMax <= TOLERANCE, `${tag} script focus on header controls keeps scroll position`, `controls=${n} maxDelta=${scriptMax}${scriptWhere ? ` at "${scriptWhere}"` : ''}`);

      // 3. Shift+Tab from the section heading area back into the header: the page must not move either.
      await page.evaluate((id) => {
        const el = document.getElementById(id);
        el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }, id);
      const back = await walkHeader(page, `Shift+${tab}`, 20);
      check(back.controls > 0 && back.maxDelta <= TOLERANCE, `${tag} Shift+Tab into header keeps scroll position`, `controls=${back.controls} maxDelta=${back.maxDelta}${back.where ? ` at "${back.where}"` : ''}`);

      // 4. Focus inside page content is still scrolled clear of the sticky header. Firefox does not scroll an element
      //    that is already inside the viewport when it takes focus (with or without this fix), so it is skipped there.
      if (name === 'firefox') {
        await ctx.close();
        continue;
      }
      //    The first visible control after the section is placed fully under the header, then focused.
      await page.evaluate((id) => {
        const header = document.querySelector('[data-site-header]');
        const after = [...document.querySelectorAll('main a[href], main button')].filter(
          (e) => e.getBoundingClientRect().height > 0 && document.getElementById(id).compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
        const el = after[0];
        el.dataset.focusProbe = '1';
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, scrollY + el.getBoundingClientRect().top - (header.getBoundingClientRect().height - el.getBoundingClientRect().height) / 2);
        document.documentElement.style.scrollBehavior = '';
      }, id);
      await settled(page);
      await page.evaluate(() => document.querySelector('[data-focus-probe]').focus());
      await settled(page);
      const clear = await page.evaluate(() => {
        const el = document.querySelector('[data-focus-probe]');
        const header = document.querySelector('[data-site-header]');
        return { top: Math.round(el.getBoundingClientRect().top), headerBottom: Math.round(header.getBoundingClientRect().bottom), focused: document.activeElement === el };
      });
      check(clear.focused && clear.top >= clear.headerBottom, `${tag} focused content is not hidden under the header`, JSON.stringify(clear));

      await ctx.close();
    }
    await browser.close();
  }
} finally {
  server?.kill();
}
console.log(`header focus scroll: passed ${pass}, failed ${fail}`);
process.exit(fail ? 1 : 0);
