import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const { PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET } = loadEnv(import.meta.env.MODE, process.cwd(), '');

const projectId = PUBLIC_SANITY_PROJECT_ID || 'twb7fz1z';
const dataset = PUBLIC_SANITY_DATASET || 'site-blog';
const sanityVersion = '7.0.0';

// https://astro.build/config
export default defineConfig({
  site: 'https://ismiabbas.dev/',
  session: false,
  vite: {
    plugins: [tailwindcss()],
    define: {
      'process.env.PKG_BUILD_VERSION': JSON.stringify(sanityVersion),
    },
  },
  markdown: {
    shikiConfig: {
      theme: 'catppuccin-mocha',
    },
  },
  integrations: [
    sitemap(),
    react(),
    sanity({
      projectId,
      dataset,
      useCdn: false,
      studioBasePath: '/studio',
      apiVersion: '2025-05-09',
    }),
  ],
  adapter: cloudflare({
    imageService: 'compile',
  }),
});
