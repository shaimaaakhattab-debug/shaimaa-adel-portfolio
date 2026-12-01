// Lists the elements that stick out of the viewport horizontally (left or right).
// Usage: node scripts/overflow-find.mjs [url] [widths...]   (needs `npm run build`; preview on PORT, default 4340)
import { chromium } from 'playwright';
import { launchChromium, open, startPreview, waitUp } from './_lib.mjs';

const url = process.argv[2] || '/ar/';
const widths = process.argv.slice(3).map(Number).filter(Boolean);
const server = startPreview();
try {
  await waitUp();
  const browser = await launchChromium(chromium);
  for (const w of widths.length ? widths : [320, 1024]) {
    const { ctx, page } = await open(browser, url, { w, h: 900 });
    const r = await page.evaluate(() => {
      document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible'));
      const vw = document.documentElement.clientWidth;
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        const b = el.getBoundingClientRect();
        if (!b.width || (b.right <= vw + 0.5 && b.left >= -0.5)) continue;
        // Report the innermost offenders only.
        if ([...el.children].some((c) => { const cb = c.getBoundingClientRect(); return cb.right > vw + 0.5 || cb.left < -0.5; })) continue;
        const path = [];
        for (let n = el; n && n !== document.body && path.length < 5; n = n.parentElement) path.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.classList.length ? '.' + [...n.classList].join('.') : ''));
        out.push({ path: path.join(' > '), left: Math.round(b.left), right: Math.round(b.right), text: (el.textContent || '').trim().slice(0, 60) });
      }
      return { vw, sw: document.documentElement.scrollWidth, out: out.slice(0, 15) };
    });
    console.log(`${url} @${w}: scrollWidth ${r.sw} / ${r.vw}`);
    for (const o of r.out) console.log(`  [${o.left}..${o.right}] ${o.path} "${o.text}"`);
    await ctx.close();
  }
  await browser.close();
} finally {
  server?.kill();
}
