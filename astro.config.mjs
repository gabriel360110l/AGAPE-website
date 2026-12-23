import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  // The public address, for canonical links, share images and the sitemap. Change it here when the site moves.
  site: 'https://gabriel360110l.github.io/AGAPE-website',
  integrations: [tailwind({ applyBaseStyles: false })],
  build: { inlineStylesheets: 'auto' },
});
