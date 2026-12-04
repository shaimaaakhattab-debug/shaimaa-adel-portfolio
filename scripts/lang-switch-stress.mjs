// Repeated language-switch test: loads a section URL many times, switches language by mouse click and by
// keyboard, and checks that the same section is kept. Prints diagnostics for every miss.
// Usage: node scripts/lang-switch-stress.mjs [runs]   (needs `npm run build` first; preview on PORT, default 4340)
import { chromium } from 'playwright';
import { base, launchChromium, open, startPreview, waitUp } from './_lib.mjs';

const runs = Number(process.argv[2]) || 10;
const cases = [
  { from: '/', hash: '#skills', to: '/ar/' },
  { from: '/ar/', hash: '#skills', to: '/' },
  { from: '/', hash: '#experience', to: '/ar/' },
  { from: '/ar/', hash: '#leadership', to: '/' },
];

const server = startPreview();
let pass = 0;
let fail = 0;
try {
  await waitUp();
  const browser = await launchChromium(chromium);
  for (const c of cases) {
    for (const mode of ['click', 'keyboard']) {
      for (let i = 0; i < runs; i++) {
        const { ctx, page } = await open(browser, c.from + c.hash, { w: 1440, h: 900 });
        const before = await page.evaluate((id) => {
          const el = document.getElementById(id);
          const cur = document.querySelector('[data-nav-link][aria-current="true"]')?.getAttribute('href');
          return { y: Math.round(scrollY), top: Math.round(el.getBoundingClientRect().top), cur };
        }, c.hash.slice(1));
        // Record what the page looked like at the moment of the click (after lang.ts set the href). sessionStorage
        // survives the navigation, so the destination page can report it.
        await page.evaluate(() => {
          const rec = (ev) => {
            const a = ev.target.closest?.('[data-lang-switch]');
            if (!a) return;
            const cur = document.querySelector('[data-nav-link][aria-current="true"]')?.getAttribute('href');
            sessionStorage.setItem('diag', JSON.stringify({ type: ev.type, y: Math.round(scrollY), cur, href: a.getAttribute('href') }));
          };
          document.addEventListener('click', rec);
        });
        const link = page.locator('.bar-lang [data-lang-switch]');
        if (mode === 'click') {
          // Real pointer click (no Playwright scroll-into-view of the sticky header first).
          const box = await link.boundingBox();
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        } else {
          await link.focus();
          await page.keyboard.press('Enter');
        }
        await page.waitForURL((u) => u.pathname === c.to, { timeout: 8000 }).catch(() => {});
        const u = new URL(page.url());
        const ok = u.pathname === c.to && u.hash === c.hash;
        if (ok) pass++;
        else {
          fail++;
          const atClick = await page.evaluate(() => sessionStorage.getItem('diag')).catch(() => null);
          console.log(`MISS ${mode} ${c.from}${c.hash} -> ${u.pathname}${u.hash} before=${JSON.stringify(before)} atClick=${atClick}`);
        }
        await ctx.close();
      }
      console.log(`${mode} ${c.from}${c.hash}: done`);
    }
  }
  await browser.close();
} finally {
  server?.kill();
}
console.log(`lang switch stress: ${pass} pass, ${fail} fail (${runs} runs per case and mode)`);
process.exit(fail ? 1 : 0);
