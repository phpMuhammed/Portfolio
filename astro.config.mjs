// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// Written by scripts/pull-content.mjs: article path to the day it last changed.
const lastmodFile = new URL('./.generated/lastmod.json', import.meta.url);
const lastmod = existsSync(lastmodFile) ? JSON.parse(readFileSync(lastmodFile, 'utf8')) : {};

// https://astro.build/config
export default defineConfig({
  site: 'https://mhmd-musabeh.vercel.app',
  vite: {
    plugins: [tailwindcss()]
  },

  // The default theme's comments are too faint to read.
  markdown: { shikiConfig: { theme: 'github-dark-high-contrast' } },
  image: { layout: 'constrained', responsiveStyles: true },

  integrations: [
    sitemap({
      serialize: (item) => {
        const day = lastmod[new URL(item.url).pathname];
        return day ? { ...item, lastmod: day } : item;
      },
    }),
  ]
});