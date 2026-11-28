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
        // Fold first, with live animations pinned at a representative frame.
        if (p.key === 'home') {
          await page.screenshot({ path: join(dir, `${p.key}-${w}-${theme}-fold.png`) });
          n++;
        }
        // Chromium's fullPage capture restarts CSS animations mid-capture (edges undrawn, bars at
        // scaleX(0)). Capture the full page in the site's own static state instead: the same
        // html[data-motion='off'] rendering the pause toggle produces, where every diagram, bar
        // and packet sits at its designed rest position. The toggle button keeps its "on" icon.
        await page.evaluate(() => {
          document.documentElement.setAttribute('data-motion', 'off');
          document.documentElement.classList.remove('motion-ready');
        });
        await page.waitForTimeout(300);
        await page.screenshot({ path: join(dir, `${p.key}-${w}-${theme}.png`), fullPage: true });
        n++;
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
