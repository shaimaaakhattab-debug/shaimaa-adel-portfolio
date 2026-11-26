// Generates favicon, icons, manifest, OG image and copies the CV into public/. Flat colours only.
import sharp from 'sharp';
import { copyFileSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
mkdirSync(join(pub, 'cv'), { recursive: true });

const INK = '#14151A';
const ACCENT = '#2F5D7C';
const BG = '#FAF8F5';

// SA monogram paths on a 64x64 grid (same geometry as src/components/ui/Monogram.astro).
const sPath = 'M28 21C28 15 12 15 12 24C12 33 29 31 29 40C29 49 12 49 12 43';
const aPath = 'M34 48L46 16L58 48';
const barPath = 'M38.5 38H53.5';

const mono = (ink, accent, sw = 5) =>
  `<path d="${sPath}" stroke="${ink}" stroke-width="${sw}" fill="none" stroke-linecap="square" stroke-linejoin="miter"/>` +
  `<path d="${aPath}" stroke="${ink}" stroke-width="${sw}" fill="none" stroke-linecap="square" stroke-linejoin="miter"/>` +
  `<path d="${barPath}" stroke="${accent}" stroke-width="${sw - 1}" fill="none"/>`;

// Adaptive favicon.svg
writeFileSync(
  join(pub, 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<style>
.i{stroke:${INK}}.a{stroke:${ACCENT}}.b{fill:${BG}}
@media (prefers-color-scheme: dark){.i{stroke:#ECE9E3}.a{stroke:#8FB4D6}.b{fill:#0E0F13}}
</style>
<rect class="b" width="64" height="64" rx="12"/>
<path class="i" d="${sPath}" stroke-width="5.5" fill="none"/>
<path class="i" d="${aPath}" stroke-width="5.5" fill="none"/>
<path class="a" d="${barPath}" stroke-width="4.5" fill="none"/>
</svg>
`
);

const iconSvg = (size, pad) => {
  const scale = (size - pad * 2) / 64;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<rect width="${size}" height="${size}" fill="${BG}"/>
<g transform="translate(${pad} ${pad}) scale(${scale})">${mono(INK, ACCENT)}</g></svg>`
  );
};

const png = (size, pad) => sharp(iconSvg(size, pad)).png().toBuffer();

writeFileSync(join(pub, 'apple-touch-icon.png'), await png(180, 24));
writeFileSync(join(pub, 'icon-192.png'), await png(192, 26));
writeFileSync(join(pub, 'icon-512.png'), await png(512, 70));

// ICO writer (PNG-in-ICO) with 16/32/48.
const sizes = [16, 32, 48];
const pngs = [];
for (const s of sizes) pngs.push(await png(s, Math.round(s * 0.12)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return e;
});
writeFileSync(join(pub, 'favicon.ico'), Buffer.concat([header, ...entries, ...pngs]));

// OG image 1200x630, flat colours, system fonts.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${BG}"/>
<g stroke="${INK}" stroke-opacity="0.18" stroke-width="1.5" fill="none">
<rect x="780" y="120" width="120" height="56"/><rect x="960" y="120" width="120" height="56"/>
<rect x="780" y="260" width="120" height="56"/><rect x="960" y="260" width="120" height="56"/>
<rect x="870" y="400" width="120" height="56"/>
<path d="M900 148H960M840 176V260M1020 176V260M840 316L930 400M1020 316L930 400"/>
</g>
<g transform="translate(80 80) scale(1.6)">${mono(INK, ACCENT)}</g>
<text x="80" y="300" font-family="Georgia, 'Times New Roman', serif" font-size="84" fill="${INK}">Shaimaa Adel</text>
<text x="80" y="370" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="${ACCENT}">Senior Backend Engineer | Team Lead</text>
<text x="80" y="420" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#565A66">.NET | AWS | Microservices</text>
<rect x="80" y="520" width="80" height="4" fill="${ACCENT}"/>
<text x="80" y="570" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#565A66">Cairo, Egypt</text>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(join(pub, 'og-image.png'));

writeFileSync(
  join(pub, 'site.webmanifest'),
  JSON.stringify(
    {
      name: 'Shaimaa Adel',
      short_name: 'Shaimaa Adel',
      description: 'Portfolio of Shaimaa Adel, Senior Backend Engineer and Team Lead.',
      start_url: '/',
      display: 'standalone',
      background_color: BG,
      theme_color: BG,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2
  ) + '\n'
);

writeFileSync(
  join(pub, '_headers'),
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
`
);

copyFileSync('D:/Users/skhattab/Downloads/Shaimaa_Adel_CV_2026.pdf', join(pub, 'cv', 'Shaimaa-Adel-CV.pdf'));
console.log('CV bytes', statSync(join(pub, 'cv', 'Shaimaa-Adel-CV.pdf')).size);
const meta = await sharp(join(pub, 'og-image.png')).metadata();
console.log('og', meta.width, meta.height);
