// Post-build verification: dist contents, sizes, greps. Prints a report.
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

const dist = walk(join(root, 'dist'));
const sum = (f) => dist.filter(f).reduce((a, p) => a + statSync(p).size, 0);
console.log('dist files:', dist.length, 'total bytes:', sum(() => true));
console.log('JS bytes:', sum((p) => p.endsWith('.js')), 'CSS bytes:', sum((p) => p.endsWith('.css')), 'font bytes:', sum((p) => p.endsWith('.woff2')));
console.log('HTML pages:', dist.filter((p) => p.endsWith('.html')).map((p) => relative(join(root, 'dist'), p)).join(', '));
for (const f of ['index.html', 'projects/lloyds-london-market/index.html', 'projects/networking-platform/index.html', 'projects/core-audit/index.html', 'ar/index.html', 'ar/projects/lloyds-london-market/index.html', 'ar/projects/networking-platform/index.html', 'ar/projects/core-audit/index.html', '404.html', 'ar/404.html', 'sitemap-index.xml', 'sitemap-0.xml', 'robots.txt', 'favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'site.webmanifest', 'ar/site.webmanifest', 'og-image.png', 'og-image-ar.png', 'cv/Shaimaa-Adel-CV.pdf', '_headers'])
  console.log(existsSync(join(root, 'dist', f)) ? 'OK     ' : 'MISSING', f);
console.log('--- robots.txt\n' + readFileSync(join(root, 'dist', 'robots.txt'), 'utf8'));
console.log('--- sitemap-0.xml\n' + readFileSync(join(root, 'dist', 'sitemap-0.xml'), 'utf8'));

const textExt = new Set(['.html', '.css', '.js', '.xml', '.txt', '.webmanifest', '.svg', '.astro', '.ts', '.mjs', '.json']);
const srcFiles = walk(join(root, 'src'));
const distText = dist.filter((p) => textExt.has(extname(p)) || p.endsWith('_headers'));
const count = (files, re) => {
  let n = 0;
  const hits = [];
  for (const f of files) {
    const m = readFileSync(f, 'utf8').match(re);
    if (m) {
      n += m.length;
      hits.push(relative(root, f));
    }
  }
  return `${n} ${hits.slice(0, 4).join(' ')}`;
};
const absent = ['linear-gradient', 'radial-gradient', 'conic-gradient', 'shaimaa-adel\\.pages\\.dev', 'DXC\\.LM\\.SDK', 'github\\.com', 'shaimaa-adel-07a18a139'];
for (const a of absent) console.log(`ABSENT ${a}: dist=${count(distText, new RegExp(a, 'gi'))} | src=${count(srcFiles, new RegExp(a, 'gi'))}`);
const present = ['شيماء عادل', 'hreflang="ar"', 'og:locale" content="ar_AR"', 'Senior Software Engineer', 'Backend Development', 'Microservices', 'shaimaaakhattab@gmail\\.com', '\\+20 115 308 7285', 'tel:\\+201153087285', 'mailto:shaimaaakhattab@gmail\\.com', 'https://www\\.linkedin\\.com/in/shaimaa-adel/'];
for (const p of present) console.log(`PRESENT ${p}: dist=${count(distText, new RegExp(p, 'g'))}`);
const home = readFileSync(join(root, 'dist', 'index.html'), 'utf8');
const edu = home.match(/<section[^>]*id="education"[\s\S]*?<\/section>/);
console.log('education section found:', Boolean(edu), '| contains ABP:', edu ? /ABP/.test(edu[0]) : 'n/a');
console.log('ABP occurrences in home:', (home.match(/ABP Framework/g) || []).length);
console.log('theme script before stylesheet:', home.indexOf('data-theme') > 0 && home.indexOf('data-theme') < home.search(/<link rel="stylesheet"|<style/));
console.log('h1 count:', (home.match(/<h1[\s>]/g) || []).length);
