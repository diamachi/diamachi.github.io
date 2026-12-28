import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import rehypeHeadingLinks from './src/plugins/rehypeHeadingLinks.mjs';
import rehypeTableWrapper from './src/plugins/rehypeTableWrapper.mjs';

const site = process.env.SITE_URL || 'https://diamachi.github.io';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.endsWith('/about/'),
    }),
  ],
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeHeadingLinks, rehypeTableWrapper],
    }),
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: false,
    },
  },
});
