import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: [['list'], ['@lumyn/playwright', { reportTitle: 'Lumyn CI examples: Playwright' }]],
  // A short wait, so the test that fails on purpose fails fast.
  expect: { timeout: 2000 },
  use: {
    // The Chrome that is already installed, so there is no browser to download.
    channel: 'chrome',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
});
