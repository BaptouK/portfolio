import { defineConfig } from '@playwright/test';

// Runs only inside mcr.microsoft.com/playwright:v1.60.0-noble (see `npm run test:e2e`).
export default defineConfig({
  testDir: 'tests/e2e',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321' },
  webServer: { command: 'node tests/e2e/serve.mjs', url: 'http://localhost:4321', reuseExistingServer: false },
});
