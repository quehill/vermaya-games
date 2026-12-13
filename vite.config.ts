import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/vermaya-games/',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Vermaya Games',
        short_name: 'Vermaya',
        description: 'Learning games for kindergarten through 3rd grade.',
        theme_color: '#4f7cff',
        background_color: '#fff8ec',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/vermaya-games/',
        scope: '/vermaya-games/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,webp,ico,webmanifest}'],
      },
    }),
  ],
});
