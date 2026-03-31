import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: 'PROTECT/core-system',
          dest: 'PROTECT'
        },
        {
          src: 'PROTECT/development',
          dest: 'PROTECT'
        }
      ]
    }),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'CREATE/web/app',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true
      },
      manifest: {
        name: "Universal App Template",
        short_name: "App",
        description: "Firebase + Google認証対応の汎用アプリテンプレート",
        start_url: ".",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#667eea",
        orientation: "portrait",
        icons: [
          {
            src: "/icons/icon-180.png",
            sizes: "180x180",
            type: "image/png",
            purpose: "any maskable"
          },
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable"
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable"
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