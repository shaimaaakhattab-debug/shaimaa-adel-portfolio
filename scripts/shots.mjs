// Settled screenshots of all pages, 1440x900 and 390x844, light and dark, into .review/polish-screenshots/.
import { join } from 'node:path';
import { chromium } from 'playwright';
import { pages, open, settle, startPreview, waitUp, outDir, launchChromium } from './_lib.mjs';

const dir = outDir('polish-screenshots');
const server = startPreview();
let code = 0;
try {
  await waitUp();
  const browser = await launchChromium(chromium);
  let n = 0;
  for (const p of pages) {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      for (const theme of ['light', 'dark']) {
        const { ctx, page } = await open(browser, p.url, { theme, w, h });
        await settle(page);
        await page.screenshot({ path: join(dir, `${p.key}-${w}-${theme}.png`), fullPage: true });
        n++;
        if (p.key === 'home') {
          await page.screenshot({ path: join(dir, `${p.key}-${w}-${theme}-fold.png`) });
          n++;
        }
        await ctx.close();
      }
    }
  }
  for (const theme of ['light', 'dark']) {
    const { ctx, page } = await open(browser, '/', { theme, w: 390, h: 844 });
    await page.click('[data-menu-btn]');
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(dir, `home-390-menu-open-${theme}.png`) });
    n++;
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
