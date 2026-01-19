import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
    test('should load homepage successfully', async ({ page }) => {
        await page.goto('/');

        // Check page loads
        await expect(page).toHaveTitle(/danaangi/i);
    });

    test('should have navigation header', async ({ page }) => {
        await page.goto('/');

        // Check header elements
        await expect(page.locator('header')).toBeVisible();
        await expect(page.locator('nav')).toBeVisible();
    });

    test('should have language switcher', async ({ page }) => {
        await page.goto('/');

        // Check language switcher exists
        const languageSwitcher = page.locator('button, select').filter({ hasText: /vi|en|language/i });
        await expect(languageSwitcher.first()).toBeVisible();
    });

    test('should navigate to search page', async ({ page }) => {
        await page.goto('/');

        // Find and click search/discover link
        const searchLink = page.locator('a[href*="/search"]');
        if (await searchLink.count() > 0) {
            await searchLink.first().click();
            await expect(page).toHaveURL(/\/search/);
        }
    });

    test('should have login/signup links when not authenticated', async ({ page }) => {
        await page.goto('/');

        // Check for auth links
        const loginLink = page.locator('a[href*="/login"]');
        const signupLink = page.locator('a[href*="/signup"]');

        // At least one should be visible
        const loginVisible = await loginLink.count() > 0;
        const signupVisible = await signupLink.count() > 0;

        expect(loginVisible || signupVisible).toBeTruthy();
    });
});
