// Real screenshots of the live Core Audit site (https://coreauditcpa.com/), optimised to WebP.
// Usage: node scripts/capture-core-audit.mjs  -> public/images/projects/core-audit/*.webp
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { root, launchChromium } from './_lib.mjs';

const LIVE = 'https://coreauditcpa.com';
const out = join(root, 'public', 'images', 'projects', 'core-audit');
mkdirSync(out, { recursive: true });

const shots = [
  { name: 'home-desktop', path: '/', w: 1440, h: 900, outW: 1440 },
  { name: 'services-desktop', path: '/Services', w: 1440, h: 900, outW: 1440 },
  { name: 'contact-desktop', path: '/Contact', w: 1440, h: 900, outW: 1440 },
  { name: 'home-mobile', path: '/', w: 390, h: 844, outW: 780 },
  { name: 'services-mobile', path: '/Services', w: 390, h: 844, outW: 780 },
];

const browser = await launchChromium(chromium);
let code = 0;
try {
  for (const s of shots) {
    const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.w < 600 ? 2 : 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const res = await page.goto(LIVE + s.path, { waitUntil: 'networkidle', timeout: 60000 });
    if (!res || !res.ok()) throw new Error(`live site not reachable: ${LIVE + s.path} -> ${res?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    // Hide floating widgets (WhatsApp button, back-to-top) so the capture shows the page itself.
    await page.addStyleTag({ content: '.whatsapp-fab,.back-to-top{display:none!important}' });
    await page.waitForTimeout(800);
    const png = await page.screenshot({ fullPage: false });
    const file = join(out, `${s.name}.webp`);
    const info = await sharp(png).resize({ width: s.outW }).webp({ quality: 78, effort: 6 }).toFile(file);
    console.log(`${s.name}: ${info.width}x${info.height} ${statSync(file).size} B  (${await page.title()})`);
    await ctx.close();
  }
} catch (e) {
  console.log('ERROR', String(e));
  code = 1;
} finally {
  await browser.close();
}
process.exit(code);
