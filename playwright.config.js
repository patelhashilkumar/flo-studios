import { defineConfig } from '@playwright/test'

const port = 4179
const outDir = 'node_modules/.cache/browser-tests'

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  reporter: 'line',
  use: {
    baseURL: `http://localhost:${port}`,
    // Uses the Chrome already on the machine, so there is no browser to download
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npx vite build --outDir ${outDir} --emptyOutDir && npx vite preview --outDir ${outDir} --port ${port} --strictPort`,
    port,
    reuseExistingServer: false,
    timeout: 90_000,
    // A made-up project, so the tests can never reach the real database
    env: { VITE_SUPABASE_URL: 'https://browser-tests.supabase.co', VITE_SUPABASE_ANON_KEY: 'browser-tests' },
  },
})
