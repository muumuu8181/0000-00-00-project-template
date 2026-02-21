import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  return {
    resolve: {
      alias: mode === 'test' ? {
        obsidian: resolve(__dirname, 'tests/__mocks__/obsidian.ts'),
      } : {},
    },
    build: {
      lib: {
        entry: resolve(__dirname, 'src/main.ts'),
        name: 'SmartLinkSuggester',
        fileName: () => 'main.js',
        formats: ['cjs']
      },
      rollupOptions: {
        external: ['obsidian'],
        output: {
          globals: {
            obsidian: 'obsidian'
          }
        }
      },
      outDir: '.',
      emptyOutDir: false,
      sourcemap: 'inline',
      minify: false
    },
    test: {
      globals: true,
      environment: 'jsdom',
      coverage: {
        provider: 'v8'
      }
    }
  };
});
