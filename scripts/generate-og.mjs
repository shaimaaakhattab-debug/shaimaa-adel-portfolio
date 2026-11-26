// Renders public/og-image.png (1200x630) from an HTML template using the self-hosted fonts.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const font = (f) => readFileSync(join(root, 'public', 'fonts', f)).toString('base64');
const profileSrc = readFileSync(join(root, 'src', 'data', 'profile.ts'), 'utf8');
const headline = /headline:\s*'([^']+)'/.exec(profileSrc)[1];
const name = /name:\s*'([^']+)'/.exec(profileSrc)[1];

const plate = (x, y, w, label, accent) =>
  `<rect x="${x - w / 2}" y="${y - 26}" width="${w}" height="52" rx="13" fill="#121D23" stroke="${accent ? '#FF8A5B' : '#5F7480'}" stroke-width="2.5"/>
   <text x="${x}" y="${y + 6}" text-anchor="middle" font-family="JB" font-weight="600" font-size="19" fill="#E9E4D8">${label}</text>`;

const html = `<!doctype html><html><head><style>
@font-face{font-family:Br;src:url(data:font/woff2;base64,${font('bricolage-var.woff2')});font-weight:200 800}
@font-face{font-family:JB;src:url(data:font/woff2;base64,${font('jetbrains-mono-var.woff2')});font-weight:100 800}
@font-face{font-family:In;src:url(data:font/woff2;base64,${font('inter-var.woff2')});font-weight:100 900}
html,body{margin:0;width:1200px;height:630px;background:#0B1317;overflow:hidden}
.glow{position:absolute;right:-60px;top:60px;width:720px;height:620px;background:radial-gradient(closest-side,rgba(255,138,91,.22),transparent 70%)}
svg{position:absolute;right:0;top:0}
.t{position:absolute;left:72px;top:92px;width:640px;color:#E9E4D8}
.k{font:600 20px JB;color:#4FD1C5;letter-spacing:.04em}
h1{font:800 104px/0.95 Br;letter-spacing:-0.035em;margin:22px 0 28px}
.h{font:500 26px/1.4 In;color:#9DAAB0}
.bar{position:absolute;left:72px;bottom:64px;width:96px;height:6px;background:#FF8A5B}
</style></head><body><div class="glow"></div>
<svg width="640" height="630" viewBox="0 0 640 630">
<g fill="none" stroke-width="2.5" stroke="#5F7480" stroke-linecap="round">
<path d="M300 315V175H500"/><path d="M300 315V455H440"/></g>
<path d="M60 315H620" fill="none" stroke="#FF8A5B" stroke-width="6" stroke-linecap="round"/>
${plate(120, 315, 130, 'Client', true)}${plate(300, 315, 110, 'API', true)}${plate(520, 315, 130, 'Service', true)}
${plate(560, 175, 120, 'Queue', false)}${plate(500, 455, 120, 'Store', false)}
<circle cx="410" cy="315" r="26" fill="#FF8A5B" opacity=".25"/><circle cx="410" cy="315" r="9" fill="#FF8A5B"/>
</svg>
<div class="t"><div class="k">CAIRO, EGYPT</div><h1>${name.split(' ').join('<br>')}</h1><div class="h">${headline.split(' | ').slice(0,2).join(' &middot; ') + '<br>' + headline.split(' | ').slice(2).join(' &middot; ')}</div></div>
<div class="bar"></div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const shot = await page.screenshot({ type: 'png' });
await browser.close();
const out = await sharp(shot).png({ palette: true, quality: 82, colors: 96, effort: 10 }).toBuffer();
writeFileSync(join(root, 'public', 'og-image.png'), out);
console.log('og-image.png', statSync(join(root, 'public', 'og-image.png')).size, 'bytes');

