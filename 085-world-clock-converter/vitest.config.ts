import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    alias: {
      '@raycast/api': path.resolve(__dirname, './tests/mocks/raycast-api.ts'),
    },
  },
});
