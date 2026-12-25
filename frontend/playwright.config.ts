import { defineConfig, devices } from '@playwright/test'

const CI = !!process.env.CI

// One time zone for the whole run, however Playwright is started (CI calls
// `npm --prefix frontend run e2e` without the root scripts' `TZ=` prefix).
// The test runner's own date math (e.g. localNoonDaysAgo in e2e/backup.spec.ts)
// uses it, and the bookvie servers and the seeding `spawnSync` in
// e2e/fixtures.ts inherit process.env, so they get it too. SERVER_NOW in e2e/home.ts assumes
// FakeClock's local noon is in this zone.
const TZ = 'Europe/Madrid'
process.env.TZ = TZ

const PHONE_SPECS = /(^|[/\\])phone-[^/\\]*\.spec\.ts$/

// Each worker starts its own `bookvie` (see e2e/fixtures.ts) on a free port,
// with a data dir under `$TMPDIR/bookvie-e2e/<run-id>/worker-<n>/`. `baseURL`
// comes from that fixture, not from the environment.
export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/global-setup.ts',
  globalTeardown: './e2e/global-teardown.ts',
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  workers: CI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // HTML report in playwright-report/, JUnit in test-results/ (both gitignored).
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: {
    // Dates in the browser are local to the same zone as the servers (TZ above).
    timezoneId: TZ,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure-and-retries',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', testIgnore: PHONE_SPECS, use: { ...devices['Desktop Chrome'] } },
    // The phone layout's specs (AR122): desktop Chrome with touch, at
    // the window size of an upright A34, not the phone itself. 360px and sideways are reached by resizing.
    {
      name: 'phone',
      testMatch: PHONE_SPECS,
      use: { ...devices['Desktop Chrome'], viewport: { width: 412, height: 760 }, isMobile: true, hasTouch: true },
    },
  ],
})
