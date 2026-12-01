// Renders the per-language social cards public/og-image.png and public/og-image-ar.png (1200x630) from HTML
// templates using the self-hosted fonts. Usage: node scripts/generate-og.mjs [en|ar]   (default: both)
import { chromium } from 'playwright';
import sharp from 'sharp';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const font = (f) => readFileSync(join(root, 'public', 'fonts', f)).toString('base64');
// These two data files have no runtime imports, so Node can load them directly.
const { profile: en } = await import(pathToFileURL(join(root, 'src', 'data', 'profile.ts')).href);
const { profile: ar } = await import(pathToFileURL(join(root, 'src', 'data', 'ar', 'profile.ts')).href);

const arg = process.argv[2];
if (arg && arg !== 'en' && arg !== 'ar') throw new Error(`Unknown language "${arg}". Use en or ar.`);
const langs = arg ? [arg] : ['en', 'ar'];

const plate = (x, y, w, label, accent) =>
  `<rect x="${x - w / 2}" y="${y - 26}" width="${w}" height="52" rx="13" fill="#121D23" stroke="${accent ? '#FF8A5B' : '#5F7480'}" stroke-width="2.5"/>
   <text x="${x}" y="${y + 6}" text-anchor="middle" font-family="JB" font-weight="600" font-size="19" fill="#E9E4D8">${label}</text>`;

// The technical diagram is Latin and stays left-to-right in both cards.
const diagram = `<svg width="640" height="630" viewBox="0 0 640 630">
<g fill="none" stroke-width="2.5" stroke="#5F7480" stroke-linecap="round">
<path d="M300 315V175H500"/><path d="M300 315V455H440"/></g>
<path d="M60 315H620" fill="none" stroke="#FF8A5B" stroke-width="6" stroke-linecap="round"/>
${plate(120, 315, 130, 'Client', true)}${plate(300, 315, 110, 'API', true)}${plate(520, 315, 130, 'Service', true)}
${plate(560, 175, 120, 'Queue', false)}${plate(500, 455, 120, 'Store', false)}
<circle cx="410" cy="315" r="26" fill="#FF8A5B" opacity=".25"/><circle cx="410" cy="315" r="9" fill="#FF8A5B"/>
</svg>`;

const fontFaces = `@font-face{font-family:Br;src:url(data:font/woff2;base64,${font('bricolage-var.woff2')});font-weight:200 800}
@font-face{font-family:JB;src:url(data:font/woff2;base64,${font('jetbrains-mono-var.woff2')});font-weight:100 800}
@font-face{font-family:In;src:url(data:font/woff2;base64,${font('inter-var.woff2')});font-weight:100 900}`;

function englishHtml() {
  const segs = en.headlineSegments;
  const headline = segs.slice(0, 2).join(' &middot; ') + '<br>' + segs.slice(2).join(' &middot; ');
  return `<!doctype html><html lang="en"><head><style>
${fontFaces}
html,body{margin:0;width:1200px;height:630px;background:#0B1317;overflow:hidden}
.glow{position:absolute;right:-60px;top:60px;width:720px;height:620px;background:radial-gradient(closest-side,rgba(255,138,91,.22),transparent 70%)}
svg{position:absolute;right:0;top:0}
.t{position:absolute;left:72px;top:92px;width:640px;color:#E9E4D8}
.k{font:600 20px JB;color:#4FD1C5;letter-spacing:.04em}
h1{font:800 104px/0.95 Br;letter-spacing:-0.035em;margin:22px 0 28px}
.h{font:500 26px/1.4 In;color:#9DAAB0}
.bar{position:absolute;left:72px;bottom:64px;width:96px;height:6px;background:#FF8A5B}
</style></head><body><div class="glow"></div>
${diagram}
<div class="t"><div class="k">CAIRO, EGYPT</div><h1>${en.name.split(' ').join('<br>')}</h1><div class="h">${headline}</div></div>
<div class="bar"></div></body></html>`;
}

// Latin technology names are isolated (bdi dir=ltr) so they keep their order inside the right-to-left line.
const chip = (s) => (/^[\x20-\x7E]+$/.test(s) ? `<span class="c l"><bdi dir="ltr">${s}</bdi></span>` : `<span class="c">${s}</span>`);

function arabicHtml() {
  const chips = ar.headlineSegments.map(chip).join('');
  return `<!doctype html><html lang="ar" dir="rtl"><head><style>
${fontFaces}
@font-face{font-family:Ca;src:url(data:font/woff2;base64,${font('cairo-arabic-var.woff2')});font-weight:200 1000}
html,body{margin:0;width:1200px;height:630px;background:#0B1317;overflow:hidden}
.glow{position:absolute;left:-60px;top:60px;width:720px;height:620px;background:radial-gradient(closest-side,rgba(255,138,91,.22),transparent 70%)}
.d{position:absolute;left:0;top:0;direction:ltr}
.t{position:absolute;right:72px;top:64px;width:470px;color:#E9E4D8;direction:rtl;text-align:right;font-family:Ca,In,sans-serif}
.k{font:600 24px/1.4 Ca,In;color:#4FD1C5}
h1{font:800 92px/1.15 Ca,In;margin:8px 0 22px}
.row{display:flex;flex-wrap:wrap;gap:12px;direction:rtl}
.c{font:600 24px/1.3 Ca,In;color:#E9E4D8;border:2px solid #5F7480;background:#121D23;border-radius:12px;padding:6px 16px}
.c.l{font-family:JB,Ca;font-size:21px;border-color:#FF8A5B}
.bar{position:absolute;right:72px;bottom:40px;width:96px;height:6px;background:#FF8A5B}
</style></head><body><div class="glow"></div>
<div class="d">${diagram}</div>
<div class="t"><div class="k">${ar.location}</div><h1>${ar.name.split(' ').join('<br>')}</h1><div class="row">${chips}</div></div>
<div class="bar"></div></body></html>`;
}

const targets = {
  en: { html: englishHtml, file: 'og-image.png' },
  ar: { html: arabicHtml, file: 'og-image-ar.png' },
};

const browser = await chromium.launch();
for (const lang of langs) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(targets[lang].html());
  await page.evaluate(() => document.fonts.ready);
  const shot = await page.screenshot({ type: 'png' });
  await page.close();
  const out = await sharp(shot).png({ palette: true, quality: 82, colors: 96, effort: 10 }).toBuffer();
  const file = join(root, 'public', targets[lang].file);
  writeFileSync(file, out);
  console.log(targets[lang].file, statSync(file).size, 'bytes');
}
await browser.close();
