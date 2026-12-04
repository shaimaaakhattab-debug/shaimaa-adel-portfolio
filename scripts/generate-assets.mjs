// Generates favicon, icons, manifest and the paper-grain texture. The OG image has its own script (npm run og).
// The CV PDF and public/_headers are left untouched.
import sharp from 'sharp';
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
mkdirSync(join(pub, 'textures'), { recursive: true });

const INK = '#16202B';
const ACCENT = '#AE3418';
const BG = '#F4EFE6';

// One manifest per language. Icon paths are absolute so both manifests share the same files.
function writeManifests() {
  const icons = [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ];
  const base = { display: 'standalone', background_color: BG, theme_color: BG, icons };
  const manifests = {
    'site.webmanifest': {
      name: 'Shaimaa Adel',
      short_name: 'Shaimaa Adel',
      description: 'Portfolio of Shaimaa Adel, Senior Software Engineer. Backend development with .NET and AWS.',
      lang: 'en',
      dir: 'ltr',
      start_url: '/',
      ...base,
    },
    'ar/site.webmanifest': {
      name: 'شيماء عادل',
      short_name: 'شيماء عادل',
      description: 'معرض أعمال شيماء عادل، مهندسة برمجيات أولى. Backend Development باستخدام .NET و\u00A0AWS.',
      lang: 'ar',
      dir: 'rtl',
      start_url: '/ar/',
      ...base,
    },
  };
  mkdirSync(join(pub, 'ar'), { recursive: true });
  for (const [file, data] of Object.entries(manifests)) {
    writeFileSync(join(pub, file), JSON.stringify(data, null, 2) + '\n');
    console.log('wrote public/' + file);
  }
}

// `node scripts/generate-assets.mjs manifests` writes only the two manifests (icons and grain stay untouched).
if (process.argv[2] === 'manifests') {
  writeManifests();
  process.exit(0);
}

// SA monogram paths on a 64x64 grid (same geometry as src/components/ui/Monogram.astro).
const sPath = 'M28 21C28 15 12 15 12 24C12 33 29 31 29 40C29 49 12 49 12 43';
const aPath = 'M34 48L46 16L58 48';
const barPath = 'M38.5 38H53.5';

const mono = (ink, accent, sw = 5) =>
  `<path d="${sPath}" stroke="${ink}" stroke-width="${sw}" fill="none" stroke-linecap="square" stroke-linejoin="miter"/>` +
  `<path d="${aPath}" stroke="${ink}" stroke-width="${sw}" fill="none" stroke-linecap="square" stroke-linejoin="miter"/>` +
  `<path d="${barPath}" stroke="${accent}" stroke-width="${sw - 1}" fill="none"/>`;

writeFileSync(
  join(pub, 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<style>
.i{stroke:${INK}}.a{stroke:${ACCENT}}.b{fill:${BG}}
@media (prefers-color-scheme: dark){.i{stroke:#E9E4D8}.a{stroke:#FF8A5B}.b{fill:#0B1317}}
</style>
<rect class="b" width="64" height="64" rx="14"/>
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

// Paper grain: 128px tile of mid-grey noise with low alpha (about 4% effective).
const N = 128;
const raw = Buffer.alloc(N * N * 4);
let seed = 1337;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
for (let i = 0; i < N * N; i++) {
  const v = rnd() > 0.5 ? 255 : 0;
  raw[i * 4] = raw[i * 4 + 1] = raw[i * 4 + 2] = v;
  raw[i * 4 + 3] = Math.round(rnd() * 14);
}
await sharp(raw, { raw: { width: N, height: N, channels: 4 } })
  .webp({ quality: 70, alphaQuality: 80 })
  .toFile(join(pub, 'textures', 'grain.webp'));

writeManifests();
console.log('grain bytes', statSync(join(pub, 'textures', 'grain.webp')).size);
