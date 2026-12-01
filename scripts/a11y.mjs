// axe-core audit: 5 pages x light/dark x 1440/390. Usage: node scripts/a11y.mjs <label>
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { pages, open, settle, startPreview, waitUp, reviewDir, launchChromium } from './_lib.mjs';

const label = process.argv[2] || 'run';
const dir = reviewDir('logs');
const server = startPreview();
let code = 0;
try {
  await waitUp();
  const browser = await launchChromium(chromium);
  const counts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  const results = [];
  for (const p of pages) {
    for (const w of [1440, 390]) {
      for (const theme of ['light', 'dark']) {
        const { ctx, page } = await open(browser, p.url, { theme, w, h: w === 1440 ? 900 : 844 });
        await settle(page);
        // Each run is audited twice on mobile: as loaded and with the mobile menu open.
        for (const menu of w === 390 ? [false, true] : [false]) {
          if (menu) {
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.click('[data-menu-btn]');
            await page.waitForTimeout(400);
          }
          const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
          const violations = r.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })).slice(0, 10),
            nodeCount: v.nodes.length,
          }));
          for (const v of violations) counts[v.impact] = (counts[v.impact] || 0) + 1;
          results.push({ page: p.url, width: w, theme, menu, passes: r.passes.length, incomplete: r.incomplete.map((i) => i.id), violations });
          console.log(`${p.key.padEnd(14)} ${String(w).padEnd(5)} ${theme.padEnd(5)} ${menu ? 'menu-open' : 'closed   '} violations: ${violations.map((v) => `${v.id}(${v.impact},${v.nodeCount})`).join(', ') || 'none'}`);
        }
        await ctx.close();
      }
    }
  }
  await browser.close();
  const file = join(dir, `axe-${label}.json`);
  writeFileSync(file, JSON.stringify({ label, counts, results }, null, 2));
  console.log(`counts by impact (violation rules, summed over ${results.length} runs): ${JSON.stringify(counts)}`);
  console.log('wrote', file);
  const total = results.reduce((n, r) => n + r.violations.length, 0);
  console.log(total === 0 ? `A11Y ALL PASS (${results.length} audits, 0 violations)` : `A11Y FAIL: ${total} violation(s) over ${results.length} audits`);
  if (total) code = 1;
} catch (e) {
  console.log('ERROR', e);
  code = 1;
} finally {
  server?.kill();
}
process.exit(code);
