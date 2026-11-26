// Lighthouse: 4 pages x mobile/desktop x 2 runs, medians printed and written to a summary file.
// Usage: node scripts/lh.mjs [label] [runs]   -> .review/polish-logs/lh-<label>/ and lh-summary.txt (label "main" by default)
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { pages, base, root, startPreview, waitUp, outDir } from './_lib.mjs';

const label = process.argv[2] || 'main';
const runs = Number(process.argv[3] || 2);
const logs = outDir('polish-logs');
const jsonDir = outDir('polish-logs', `lh-${label}`);
const summaryFile = join(logs, label === 'main' ? 'lh-summary.txt' : `lh-summary-${label}.txt`);

process.env.CHROME_PATH = chromium.executablePath();
const server = startPreview();
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const lines = [`CHROME_PATH=${process.env.CHROME_PATH}`, `runs per cell: ${runs}`, 'page | profile | Perf | A11y | BP | SEO | LCP(s) | CLS | TBT(ms)  (medians; Perf runs: all)'];
let code = 0;
try {
  await waitUp();
  for (const p of pages) {
    for (const profile of ['mobile', 'desktop']) {
      const rows = [];
      for (let i = 1; i <= runs; i++) {
        const out = join(jsonDir, `${p.key}-${profile}-${i}.json`);
        const args = ['-y', 'lighthouse', `"${base}${p.url}"`, '--quiet', '"--chrome-flags=--headless=new --no-sandbox"', '--ignore-status-code', '--output=json', `"--output-path=${out}"`];
        if (profile === 'desktop') args.push('--preset=desktop');
        const r = spawnSync('npx', args, { cwd: root, shell: true, encoding: 'utf8', env: process.env });
        try {
          const j = JSON.parse(readFileSync(out, 'utf8'));
          if (j.runtimeError) throw new Error(j.runtimeError.message);
          const c = j.categories;
          rows.push({
            perf: Math.round(c.performance.score * 100),
            a11y: Math.round(c.accessibility.score * 100),
            bp: Math.round(c['best-practices'].score * 100),
            seo: Math.round(c.seo.score * 100),
            lcp: j.audits['largest-contentful-paint'].numericValue / 1000,
            cls: j.audits['cumulative-layout-shift'].numericValue,
            tbt: j.audits['total-blocking-time'].numericValue,
          });
        } catch (e) {
          lines.push(`${p.key} | ${profile} | run ${i} FAILED (exit ${r.status}): ${String(r.stderr || e).slice(0, 200)}`);
          code = 1;
        }
      }
      if (rows.length) {
        const m = (k) => median(rows.map((r) => r[k]));
        lines.push(
          `${p.key} | ${profile} | ${m('perf')} | ${m('a11y')} | ${m('bp')} | ${m('seo')} | ${m('lcp').toFixed(2)} | ${m('cls').toFixed(3)} | ${Math.round(m('tbt'))}  (perf runs: ${rows.map((r) => r.perf).join('/')})`,
        );
        console.log(lines[lines.length - 1]);
      }
    }
  }
} catch (e) {
  console.log('ERROR', e);
  lines.push('ERROR ' + e);
  code = 1;
} finally {
  server?.kill();
}
writeFileSync(summaryFile, lines.join('\n') + '\n');
console.log('wrote', summaryFile);
process.exit(code);
