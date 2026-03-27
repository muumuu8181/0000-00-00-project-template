import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/content.ts'),
      name: 'ContentScript',
      fileName: () => 'content.js',
      formats: ['iife'],
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'style.css') return 'content.css';
          return assetInfo.name as string;
        },
      },
    },
    outDir: 'dist',
    emptyOutDir: true,
  },
});
