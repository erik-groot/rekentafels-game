import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png', 'favicon.svg'],
      manifest: {
        name: 'Dierenopvang Tafels',
        short_name: 'Tafels',
        description: 'Oefen de tafels en bouw je eigen opvang voor babydieren.',
        lang: 'nl',
        // start_url en scope volgen vanzelf het pad van de build: '/' op de Mac Mini,
        // '/rekentafels-game/' op GitHub Pages (npm run build:pages).
        display: 'fullscreen',
        orientation: 'any',
        background_color: '#FFF7EC',
        theme_color: '#9FCDE6',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  server: {
    proxy: { '/api': 'http://127.0.0.1:3000' },
  },
});
