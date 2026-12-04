import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/config/site.ts';

// Astro writes src/pages/ar/404.astro as dist/ar/404/index.html. Cloudflare Pages serves the nearest 404.html,
// so the Arabic 404 page is also published as dist/ar/404.html.
const arabic404File = {
  name: 'arabic-404-file',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const root = fileURLToPath(dir);
      const from = join(root, 'ar', '404', 'index.html');
      if (existsSync(from)) copyFileSync(from, join(root, 'ar', '404.html'));
    },
  },
};

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'ignore',
  i18n: { locales: ['en', 'ar'], defaultLocale: 'en', routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({
      filter: (page) => !page.includes('/404'),
      i18n: { defaultLocale: 'en', locales: { en: 'en', ar: 'ar' } },
    }), arabic404File],
});
