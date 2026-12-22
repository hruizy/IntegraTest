import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': path.resolve('src') } },
  define: { __PORTABLE__: 'false', __VERSION__: '"test"' },
  test: { include: ['tests/unit/**/*.test.ts'], testTimeout: 60000 },
})
