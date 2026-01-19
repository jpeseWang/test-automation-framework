import { test as base, expect } from '@playwright/test';
import { faker } from '@faker-js/faker';

/**
 * Authentication Setup for Tests
 * Creates reusable authentication state
 */

const authSetup = base.extend({
  // This worker-scoped fixture will be initialized once per worker process
  storageState: async ({ browser }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    // Perform authentication
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_USER_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_USER_PASSWORD || 'TestPassword123!');
    await page.click('button[type="submit"]');

    // Wait for redirect or success
    await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {});

    // Save auth state
    const storageState = await context.storageState();
    await context.close();

    // Use the auth state
    await use(storageState);
  },
});

authSetup('authenticate', async ({ page, storageState }) => {
  // This test will be run as a setup step
  // The storageState fixture ensures authentication happens
  if (typeof storageState === 'object' && 'cookies' in storageState) {
    expect(storageState.cookies.length).toBeGreaterThan(0);
  }
});

export default authSetup;
