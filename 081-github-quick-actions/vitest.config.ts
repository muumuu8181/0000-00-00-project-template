import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    alias: {
      '@raycast/api': path.resolve(__dirname, './tests/mocks/raycast-api.tsx'),
    },
  },
});
