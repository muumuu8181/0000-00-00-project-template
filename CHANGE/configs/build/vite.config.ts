import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  root: path.resolve(__dirname, '../../../CREATE/web/app/'),
  build: {
    outDir: path.resolve(__dirname, '../../../PROTECT/deployment/dist'),
    emptyOutDir: true
  },
  server: {
    fs: {
      // Allow serving files from one level up to the project root
      allow: ['../../../../']
    },
    port: 3000,
    open: true,
    host: true
  },
  resolve: {
    alias: {
      '@core': path.resolve(__dirname, '../../../PROTECT/core-system/core'),
      '@shared': path.resolve(__dirname, '../../../PROTECT/core-system/shared'),
      '@web': path.resolve(__dirname, '../../../CREATE/web/app/src')
    }
  }
});