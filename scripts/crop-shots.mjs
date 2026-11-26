// Splits a full-page screenshot into viewport-tall slices for close inspection: node scripts/crop-shots.mjs <file> [sliceHeight]
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';

const file = process.argv[2];
const sliceH = Number(process.argv[3] || 1200);
const out = join(dirname(file), 'slices');
mkdirSync(out, { recursive: true });
const { width, height } = await sharp(file).metadata();
let i = 0;
for (let top = 0; top < height; top += sliceH) {
  const h = Math.min(sliceH, height - top);
  await sharp(file).extract({ left: 0, top, width, height: h }).toFile(join(out, `${basename(file, '.png')}-${String(i++).padStart(2, '0')}.png`));
}
console.log(i, 'slices');
