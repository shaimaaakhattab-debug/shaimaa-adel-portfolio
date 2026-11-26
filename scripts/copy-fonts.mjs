// Copies self-hosted variable woff2 fonts (Latin subset, OFL) from fontsource into public/fonts.
import { copyFileSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'fonts');
mkdirSync(out, { recursive: true });

const fonts = [
  ['bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', 'bricolage-var.woff2'],
  ['inter', 'inter-latin-wght-normal.woff2', 'inter-var.woff2'],
  ['jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2', 'jetbrains-mono-var.woff2'],
];

for (const [pkg, source, target] of fonts) {
  const dir = join(root, 'node_modules', '@fontsource-variable', pkg, 'files');
  const file = join(dir, source);
  if (!existsSync(file)) throw new Error(`Missing ${source} for ${pkg} in ${dir}`);
  copyFileSync(file, join(out, target));
  console.log(target, statSync(join(out, target)).size, 'bytes');
}

// Fraunces was removed in the redesign.
rmSync(join(out, 'fraunces-var.woff2'), { force: true });
