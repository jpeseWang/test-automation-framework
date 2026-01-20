import { test, expect } from '@playwright/test';

/**
 * Basic Framework Demo Test
 * This test is used to verify that the framework is configured correctly
 * and can generate a report.
 */

test.describe('Framework Configuration Demo', () => {
    test('should load the home page and verify title', async ({ page }) => {
        // Navigate to the base URL (as configured in playwright.config.ts)
        // If BASE_URL is not set or not reachable, this might fail unless pointing to a public site.
        // For demo purposes, we'll try to go to the base URL if possible.
        const baseUrl = process.env.BASE_URL || 'https://playwright.dev/';
        await page.goto(baseUrl);

        // Basic assertion: verify the page title
        // Note: Change this to match your application's title if BASE_URL is set
        if (baseUrl.includes('playwright.dev')) {
            await expect(page).toHaveTitle(/Playwright/);
        } else {
            // General assertion for other sites
            const title = await page.title();
            console.log(`Navigated to ${baseUrl}, page title is: ${title}`);
            expect(title).toBeTruthy();
        }

        // Capture a screenshot for the report
        await page.screenshot({ path: 'test-results/demo-home-page.png' });
    });

    test('simple arithmetic validation', async () => {
        // A non-browser test to verify the test runner itself
        expect(1 + 1).toBe(2);
    });
});
