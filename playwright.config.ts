import { defineConfig } from '@playwright/test'

const port = process.env.PORT || '4173'

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30000,
  expect: { timeout: 6000 },
  workers: '60%',
  reporter: './scripts/e2e-report.mjs',
  fullyParallel: true,
  use: { channel: 'chrome', baseURL: `http://localhost:${port}/IntegraTest/`, locale: 'ca-ES', trace: 'off', actionTimeout: 6000, screenshot: 'only-on-failure' },
  projects: [
    { name: 'escriptori', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobil', use: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } },
    { name: 'tauleta', use: { viewport: { width: 768, height: 1024 }, hasTouch: true }, testMatch: /a11y/ },
  ],
  webServer: { command: 'node scripts/serve.mjs', url: `http://localhost:${port}/IntegraTest/`, reuseExistingServer: true },
})
