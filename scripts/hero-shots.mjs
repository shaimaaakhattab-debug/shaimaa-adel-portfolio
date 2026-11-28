// Hero fold screenshots at the responsive breakpoints, both themes. Output: .review/polish-screenshots/hero-<w>-<theme>.png
// Usage: node scripts/hero-shots.mjs [widths comma separated]
import { join } from 'node:path';
import { chromium } from 'playwright';
import { open, settle, startPreview, waitUp, outDir, launchChromium } from './_lib.mjs';

const dir = outDir('polish-screenshots');
const sizes = (process.argv[2] || '1440x900,1920x1080,1280x720,1100x800,1024x768,768x1024,390x844,320x700')
  .split(',')
  .map((s) => s.split('x').map(Number));
const server = startPreview();
let code = 0;
try {
  await waitUp();
  const browser = await launchChromium(chromium);
  for (const [w, h] of sizes) {
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await open(browser, '/', { theme, w, h });
      await page.waitForTimeout(600);
      await settle(page);
      const m = await page.evaluate(() => {
        const r = (s) => document.querySelector(s)?.getBoundingClientRect();
        const d = r('svg.desk');
        const f = r('.frame');
        return {
          overflowX: document.documentElement.scrollWidth - innerWidth,
          desk: d && d.width ? [Math.round(d.width), Math.round(d.height), Math.round(d.bottom)] : null,
          frame: f ? [Math.round(f.left), Math.round(f.right), Math.round(f.width), Math.round(f.height)] : null,
        };
      });
      console.log(w, h, theme, JSON.stringify(m));
      await page.screenshot({ path: join(dir, `hero-${w}-${theme}.png`) });
      await ctx.close();
    }
  }
  await browser.close();
} catch (e) {
  console.log('ERROR', e);
  code = 1;
} finally {
  server?.kill();
}
process.exit(code);
