import { defineConfig } from '@playwright/test'

// Browser journeys that need only the built client: no private media and no other running app.
export default defineConfig({
  testDir: './tests/smoke',
  timeout: 45_000,
  workers: 1,
  reporter: 'list',
  outputDir: 'validation/test-results',
  use: { channel: process.env.PLAYWRIGHT_CHANNEL ?? 'chrome', headless: true, trace: 'retain-on-failure' },
})
