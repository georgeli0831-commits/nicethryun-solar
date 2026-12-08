import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/config/site.mjs';
import { createSitemapSerializer, isSearchIndexable } from './src/lib/seo.mjs';

const readData = (name) => JSON.parse(readFileSync(new URL(`./src/data/${name}.json`, import.meta.url), 'utf8'));
const serialize = createSitemapSerializer({
  domain: SITE_URL,
  products: readData('products'),
  applications: readData('applications'),
  imagePaths: readData('image-paths'),
});

// Static files only: Cloudflare Pages can build with `npm run build` → `dist`.
export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Exclude noindex pages and the patio alias; retain only canonical destinations.
      filter: isSearchIndexable,
      serialize,
    }),
  ],
});
