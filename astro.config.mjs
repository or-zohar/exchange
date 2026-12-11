import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// The site is served from a sub-address of the GitHub Pages account:
// https://or-zohar.github.io/exchange/
// `base` must match the GitHub repository name ("exchange").
export default defineConfig({
  site: 'https://or-zohar.github.io',
  base: '/exchange',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  image: {
    domains: [],
  },
});
