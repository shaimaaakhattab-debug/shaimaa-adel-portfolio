// Copies self-hosted variable woff2 fonts (Latin subset, OFL) from fontsource into public/fonts.
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'fonts');
mkdirSync(out, { recursive: true });

const fonts = [
  ['fraunces', 'fraunces-var.woff2'],
  ['inter', 'inter-var.woff2'],
  ['jetbrains-mono', 'jetbrains-mono-var.woff2'],
];

for (const [pkg, target] of fonts) {
  const dir = join(root, 'node_modules', '@fontsource-variable', pkg, 'files');
  const file = readdirSync(dir).find((f) => f === `${pkg}-latin-wght-normal.woff2`);
  if (!file) throw new Error(`No latin wght woff2 for ${pkg} in ${dir}`);
  copyFileSync(join(dir, file), join(out, target));
  console.log(target, statSync(join(out, target)).size, 'bytes');
}
