import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    alias: {
      '@raycast/api': './tests/mocks/raycast-api.ts'
    }
  }
})
