// English text regression. Extracts the visible text of every English page in dist/ and compares it to a
// saved baseline, so later bilingual work cannot change the English copy by accident.
//   node scripts/en-regression.mjs --save   write the baseline
//   node scripts/en-regression.mjs          compare; prints differing sentences, exits 1 on any difference
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const baselineDir = 'd:\\proj\\ShaimaaPortfolioNew\\.review\\bilingual\\baseline\\en';
const save = process.argv.includes('--save');

const entities = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '\u2013',
  mdash: '\u2014',
  rsquo: '\u2019',
  lsquo: '\u2018',
  ldquo: '\u201c',
  rdquo: '\u201d',
  hellip: '\u2026',
  copy: '\u00a9',
};
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => entities[n.toLowerCase()] ?? m);

function textOf(file) {
  const html = readFileSync(file, 'utf8')
    // The mobile header AR/EN pill (UI language code, not copy) postdates the baseline. Skip only that element,
    // and only when its visible text is exactly "AR"; anything else stays in and is compared.
    .replace(/<span class="bar-lang-m"[^>]*>(<a\b[^>]*><span\b[^>]*>([^<]*)<\/span><\/a\s*>)<\/span>/gi, (m, _a, label) => (label.trim() === 'AR' ? ' ' : m))
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decode(html).replace(/\s+/g, ' ').trim();
}

const pages = [['index', join(dist, 'index.html')]];
const projects = join(dist, 'projects');
if (existsSync(projects)) {
  for (const d of readdirSync(projects, { withFileTypes: true }).filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    pages.push([`projects-${d.name}`, join(projects, d.name, 'index.html')]);
  }
}
pages.push(['404', join(dist, '404.html')]);

const sentences = (t) => t.split('. ');
let diffs = 0;

if (save) mkdirSync(baselineDir, { recursive: true });
for (const [name, file] of pages) {
  if (!existsSync(file)) {
    console.log(`MISSING ${file}`);
    diffs++;
    continue;
  }
  const text = textOf(file);
  const target = join(baselineDir, `${name}.txt`);
  if (save) {
    writeFileSync(target, text + '\n');
    console.log(`saved ${name} (${text.length} chars)`);
    continue;
  }
  if (!existsSync(target)) {
    console.log(`NO BASELINE for ${name}`);
    diffs++;
    continue;
  }
  // Older baselines kept some entities undecoded (&ndash;), so normalise both sides the same way.
  const base = decode(readFileSync(target, 'utf8').trim()).replace(/\s+/g, ' ');
  if (base === text) continue;
  const a = sentences(base);
  const b = sentences(text);
  const inB = new Set(b);
  const inA = new Set(a);
  console.log(`--- ${name}`);
  for (const s of a) if (!inB.has(s)) console.log(`- ${s}`);
  for (const s of b) if (!inA.has(s)) console.log(`+ ${s}`);
  diffs++;
}

if (!save) console.log(diffs ? `${diffs} page(s) differ from the baseline` : 'English text matches the baseline');
process.exit(diffs ? 1 : 0);
