import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'Map Application',
        short_name: 'MapApp',
        description: 'Map Application with Offline Support',
        theme_color: '#ffffff',
        icons: [
          {
            src: '/CREATE/web/assets/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/CREATE/web/assets/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  root: path.resolve(__dirname, '../../../'),
  build: {
    rollupOptions: {
      input: path.resolve(__dirname, '../../../CREATE/web/app/index.html')
    },
    outDir: path.resolve(__dirname, '../../../PROTECT/deployment/dist'),
    emptyOutDir: true
  },
  resolve: {
    alias: {
      '@core': path.resolve(__dirname, '../../../PROTECT/core-system/core'),
      '@shared': path.resolve(__dirname, '../../../PROTECT/core-system/shared'),
      '@web': path.resolve(__dirname, '../../../CREATE/web/app/src')
    }
  },
  server: {
    port: 3000,
    open: true,
    host: true
  }
});