// Cross-browser interaction checks in chromium, firefox and webkit on all five pages.
// Usage: node scripts/xbrowser.mjs   (exit 1 on any failure; browsers that cannot launch are reported, not hidden)
import { chromium, firefox, webkit } from 'playwright';
import { pages, open, startPreview, waitUp } from './_lib.mjs';

const engines = { chromium, firefox, webkit };
const server = startPreview();
const summary = {};
let anyFail = false;

const packetPos = (page) =>
  page.$$eval('svg[data-animated] .dg-packet', (cs) =>
    cs
      .filter((c) => c.getBoundingClientRect().width > 0)
      .map((c) => {
        const r = c.getBoundingClientRect();
        return `${r.x.toFixed(1)},${r.y.toFixed(1)}`;
      }),
  );

try {
  await waitUp();
  for (const [name, engine] of Object.entries(engines)) {
    let browser;
    try {
      browser = await engine.launch();
    } catch (e) {
      console.log(`BROWSER UNAVAILABLE ${name}: ${String(e).split('\n')[0]}`);
      summary[name] = 'could not launch';
      continue;
    }
    console.log(`\n== ${name} ${browser.version()} ==`);
    let pass = 0;
    let fail = 0;
    const check = (label, ok, extra = '') => {
      if (ok) pass++;
      else fail++;
      console.log(`${ok ? 'PASS' : 'FAIL'} [${name}] ${label}${extra ? ' ' + extra : ''}`);
    };
    const guard = async (label, fn) => {
      try {
        await fn();
      } catch (e) {
        check(label, false, 'threw: ' + String(e).split('\n')[0]);
      }
    };

    for (const p of pages) {
      // Theme toggle, motion toggle persistence, packets move (desktop)
      await guard(`${p.url} desktop interactions`, async () => {
        const { ctx, page, errors } = await open(browser, p.url, { w: 1440, h: 900, theme: 'light' });
        const theme = page.locator('[data-theme-toggle]');
        if (await theme.count()) {
          const before = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
          await theme.first().click();
          const after = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
          const stored = await page.evaluate(() => localStorage.getItem('theme'));
          check(`${p.url} theme toggle`, before !== after && stored === after, `${before}->${after} stored=${stored}`);
        } else check(`${p.url} theme toggle present`, false);

        const hasPackets = (await page.$$('svg[data-animated] .dg-packet')).length > 0;
        if (hasPackets) {
          await page.evaluate(() => document.querySelector('svg[data-animated]')?.scrollIntoView({ block: 'center' }));
          await page.waitForTimeout(800);
          const a = await packetPos(page);
          await page.waitForTimeout(1000);
          const b = await packetPos(page);
          check(`${p.url} packets move over 1s`, a.length > 0 && a.join() !== b.join(), `${a.length} packets`);
        }

        const tog = page.locator('[data-motion-toggle]');
        if ((await tog.count()) && (await tog.first().isVisible())) {
          await tog.first().click();
          const m1 = await page.evaluate(() => document.documentElement.getAttribute('data-motion'));
          await page.reload({ waitUntil: 'networkidle' });
          const m2 = await page.evaluate(() => document.documentElement.getAttribute('data-motion'));
          check(`${p.url} motion pause persists`, m1 === 'off' && m2 === 'off', `${m1}/${m2}`);
          if (hasPackets) {
            await page.waitForTimeout(500);
            const a = await packetPos(page);
            await page.waitForTimeout(1000);
            const b = await packetPos(page);
            check(`${p.url} packets static when paused`, a.join() === b.join());
          }
        } else check(`${p.url} motion toggle visible`, false);
        check(`${p.url} no console errors (desktop)`, errors.length === 0, errors.join(' | '));
        await ctx.close();
      });

      // Reduced motion
      await guard(`${p.url} reduced motion`, async () => {
        const { ctx, page } = await open(browser, p.url, { w: 1440, h: 900, reducedMotion: 'reduce' });
        await page.waitForTimeout(500);
        const anims = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
        const a = await packetPos(page);
        await page.waitForTimeout(1000);
        const b = await packetPos(page);
        check(`${p.url} reduced motion: 0 running animations`, anims === 0, String(anims));
        check(`${p.url} reduced motion: packets static`, a.join() === b.join(), `${a.length} packets`);
        await ctx.close();
      });

      // Mobile menu open and Escape
      await guard(`${p.url} mobile menu`, async () => {
        const { ctx, page, errors } = await open(browser, p.url, { w: 390, h: 844 });
        const btn = page.locator('[data-menu-btn]');
        if (await btn.count()) {
          await btn.focus();
          await page.keyboard.press('Enter');
          const opened = await btn.getAttribute('aria-expanded');
          await page.keyboard.press('Escape');
          const closed = await btn.getAttribute('aria-expanded');
          const back = await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-btn'));
          check(`${p.url} mobile menu opens and Escape closes`, opened === 'true' && closed === 'false' && back, `${opened}/${closed}/${back}`);
        } else check(`${p.url} mobile menu button present`, false);
        check(`${p.url} no console errors (mobile)`, errors.length === 0, errors.join(' | '));
        await ctx.close();
      });

      // Overflow at breakpoints
      for (const w of [320, 390, 768, 1024, 1440, 1920]) {
        await guard(`${p.url} overflow @${w}`, async () => {
          const { ctx, page } = await open(browser, p.url, { w, h: 800 });
          const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
          check(`${p.url} no horizontal overflow @${w}`, m.sw <= m.cw, JSON.stringify(m));
          await ctx.close();
        });
      }
    }
    await browser.close();
    summary[name] = `${pass} passed, ${fail} failed`;
    if (fail) anyFail = true;
  }
  console.log('\n== summary ==');
  for (const [k, v] of Object.entries(summary)) console.log(`${k}: ${v}`);
  if (Object.values(summary).includes('could not launch')) console.log('NOTE: at least one browser could not launch; it is NOT covered.');
} catch (e) {
  console.log('ERROR', e);
  anyFail = true;
} finally {
  server?.kill();
}
process.exit(anyFail ? 1 : 0);
