// Scans the built Arabic pages for Latin text that is not isolated for bidi (not inside <bdi>, an element with
// dir="ltr", lang="en" or class "ltr"). Usage: node scripts/ar-isolation-check.mjs   (run `npm run build` first)
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../dist/', import.meta.url);
const pages = ['ar/index.html', 'ar/projects/lloyds-london-market/index.html', 'ar/projects/networking-platform/index.html', 'ar/projects/core-audit/index.html', 'ar/404.html'];
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
let bad = 0;

for (const page of pages) {
  if (!existsSync(new URL(page, root))) { console.log(`MISSING ${page}`); bad++; continue; }
  const raw = readFileSync(new URL(page, root), 'utf8');
  // The conjunction waw must be followed by a NO-BREAK SPACE (U+00A0) before a Latin term: "و&nbsp;Angular", never
  // "وAngular", "و<bdi>" or "و Angular" with a normal space (which can strand the و at a line end). Checked on the raw
  // HTML, so it covers visible text, <head> metadata, JSON-LD and aria/alt attributes.
  const attached = [...raw.matchAll(/(?<![\u0600-\u06FF])\u0648(?=<bdi|<span dir="ltr"|[A-Za-z0-9]|\.[A-Za-z])/g)].map((x) => `attached-waw(${raw.slice(x.index, x.index + 14).replace(/\s+/g, ' ')})`);
  const normalSpace = [...raw.matchAll(/(?<![\u0600-\u06FF])\u0648(?: |&#32;)(?=<bdi|<span dir="ltr"|[A-Za-z0-9]|\.[A-Za-z])/g)].map((x) => `normal-space-waw(${raw.slice(x.index, x.index + 14)})`);
  // The no-break space must stay outside the isolate and not be doubled or turned into an entity-less normal space.
  const nbspInside = [...raw.matchAll(/<bdi\b[^>]*>\u00A0|\u0648\u00A0{2,}/g)].map((x) => `nbsp-misplaced(${x[0].slice(0, 20)})`);
  let html = raw;
  html = html.replace(/<!DOCTYPE[^>]*>/i, '').replace(/<head[\s\S]*?<\/head>/, '').replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '');
  // Walk tags, tracking whether we are inside an LTR-isolated element.
  const stack = [];
  const found = [];
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) {
      if (stack.some((s) => s.ltr)) continue;
      const text = m[4].replace(/&[a-z#0-9]+;/gi, ' ');
      for (const w of text.matchAll(/[A-Za-z][A-Za-z0-9#+./@:-]*/g)) found.push(w[0]);
      continue;
    }
    const [, close, tag, attrs] = m;
    const name = tag.toLowerCase();
    if (close) {
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].name === name) { stack.length = i; break; }
    } else if (!VOID.has(name) && !attrs.endsWith('/')) {
      const ltr = name === 'bdi' || /\bdir="ltr"/.test(attrs) || /\blang="en"/.test(attrs) || /\bclass="[^"]*\bltr\b/.test(attrs);
      stack.push({ name, ltr });
    }
  }
  // Multi-word terms must be ONE isolate, and a prefix (و, ب) must stay outside it. The conjunction و takes a
  // space ("و <bdi>Angular</bdi>"); the attached prefixes ب ل ك ف do not, so a space after those is an error.
  const split = [...html.matchAll(/<\/bdi>([\s\u00a0/&-]*)<bdi\b/g)].map((x) => `split-isolate(${x[0].slice(0, 40)})`);
  const inside = [...html.matchAll(/<bdi\b[^>]*>([\u0600-\u06FF])/g)].map((x) => `arabic-inside-isolate(${x[1]})`);
  const stranded = [...html.matchAll(/(?:^|[\s>])[بلكف]\s+<bdi\b/g)].map(() => 'stranded-prefix');
  for (const issue of [...split, ...inside, ...stranded, ...attached, ...normalSpace, ...nbspInside]) found.push(issue);
  const unique = [...new Set(found)];
  console.log(`${page}: ${unique.length ? 'UNISOLATED ' + unique.join(' ') : 'ok'}`);
  if (unique.length) bad++;
}
process.exit(bad ? 1 : 0);
