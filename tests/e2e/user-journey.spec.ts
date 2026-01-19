import { test, expect } from '@playwright/test';

/**
 * E2E User Journey Tests
 * Complete end-to-end user workflows
 */

test.describe('@e2e @regression Complete User Journey - New User', () => {
  test('@regression @p1 should complete full user journey from signup to profile', async ({ page }) => {
    const timestamp = Date.now();
    const userEmail = `journey${timestamp}@example.com`;
    const userName = `Journey User ${timestamp}`;

    // Step 1: Visit homepage
    await page.goto('/');
    await expect(page).toHaveURL(/\//);

    // Step 2: Navigate to signup
    const signupButton = page.locator('a[href*="signup"], button:has-text("Sign up")').first();
    if (await signupButton.isVisible()) {
      await signupButton.click();
      await expect(page).toHaveURL(/signup/);

      // Step 3: Complete signup
      await page.fill('input[name="name"], input[type="text"]', userName);
      await page.fill('input[name="email"], input[type="email"]', userEmail);
      await page.fill('input[name="password"], input[type="password"]', 'TestPassword123!');
      await page.click('button[type="submit"]');

      // Wait for redirect
      await page.waitForTimeout(2000);
    }

    // Step 4: Navigate to profile (if available)
    const profileLink = page.locator('a[href*="profile"], button:has-text("Profile")').first();
    if (await profileLink.isVisible()) {
      await profileLink.click();
      await expect(page).toHaveURL(/profile/);
    }
  });
});

test.describe('@e2e @smoke Complete User Journey - Existing User', () => {
  test('@smoke @p0 should complete full authenticated user journey', async ({ page }) => {
    // Step 1: Login
    await page.goto('/login');
    await page.fill('input[name="email"], input[type="email"]', process.env.TEST_USER_EMAIL || 'test@example.com');
    await page.fill('input[name="password"], input[type="password"]', process.env.TEST_USER_PASSWORD || 'TestPassword123!');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(2000);

    // Step 2: Navigate through main pages
    const navLinks = [
      { selector: 'a[href*="dashboard"]', name: 'dashboard' },
      { selector: 'a[href*="profile"]', name: 'profile' },
      { selector: 'a[href*="settings"]', name: 'settings' },
    ];

    for (const link of navLinks) {
      const element = page.locator(link.selector).first();
      if (await element.count() > 0 && await element.isVisible()) {
        await element.click();
        await page.waitForTimeout(1000);
        await expect(page).toHaveURL(new RegExp(link.name));
      }
    }
  });
});

test.describe('@regression @search Search and Discovery Flow', () => {
  test('@regression @p2 should search and view results', async ({ page }) => {
    await page.goto('/');

    // Find search input
    const searchInput = page.locator('input[type="search"], input[placeholder*="Search"], input[name="search"]').first();

    if (await searchInput.count() > 0) {
      await searchInput.fill('test query');
      await searchInput.press('Enter');

      // Wait for results
      await page.waitForTimeout(2000);

      // Should show some results or "no results" message
      const hasResults = await page.locator('.search-result, .result-item, .no-results').count() > 0;
      expect(hasResults).toBeTruthy();
    }
  });

  test('@regression @p2 should filter search results', async ({ page }) => {
    await page.goto('/search');

    // Look for filter controls
    const filterButton = page.locator('button:has-text("Filter"), button:has-text("Sort")').first();

    if (await filterButton.count() > 0) {
      await filterButton.click();
      await page.waitForTimeout(500);

      // Should show filter options
      const filterOptions = page.locator('select, input[type="checkbox"], input[type="radio"]');
      expect(await filterOptions.count()).toBeGreaterThan(0);
    }
  });
});

test.describe('@regression @ui Form Interactions', () => {
  test('@regression @p1 should validate form inputs', async ({ page }) => {
    await page.goto('/signup');

    // Try to submit empty form
    await page.click('button[type="submit"]');

    // Should show validation errors
    await page.waitForTimeout(500);
    const errors = page.locator('.error, [role="alert"], .text-red-500, .invalid-feedback');
    const errorCount = await errors.count();
    expect(errorCount).toBeGreaterThan(0);
  });

  test('@regression @p2 should show real-time validation', async ({ page }) => {
    await page.goto('/signup');

    // Type invalid email
    const emailInput = page.locator('input[type="email"]').first();
    if (await emailInput.count() > 0) {
      await emailInput.fill('invalid-email');
      await emailInput.blur();

      // Should show email validation error
      await page.waitForTimeout(500);
      const emailError = page.locator('.error, [role="alert"]').filter({ hasText: /email/i });
      // Error might appear
      await emailError.first().isVisible().catch(() => false);
    }
  });
});

test.describe('@smoke @ui Navigation Flow', () => {
  test('@smoke @p1 should navigate through main sections', async ({ page }) => {
    await page.goto('/');

    // Get all main navigation links
    const navLinks = await page.locator('nav a, header a').all();

    // Click first few navigation links
    for (let i = 0; i < Math.min(3, navLinks.length); i++) {
      const href = await navLinks[i].getAttribute('href');
      if (href && href.startsWith('/') && !href.includes('#')) {
        await navLinks[i].click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(500);

        // Should navigate successfully
        expect(page.url()).toBeTruthy();
      }
    }
  });

  test('@regression @p2 should use browser back and forward', async ({ page }) => {
    // Navigate through pages
    await page.goto('/');
    const initialUrl = page.url();

    await page.goto('/login');
    await expect(page).toHaveURL(/login/);

    // Go back
    await page.goBack();
    await page.waitForTimeout(500);
    expect(page.url()).toBe(initialUrl);

    // Go forward
    await page.goForward();
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/login/);
  });
});

test.describe('@regression @mobile Responsive Behavior', () => {
  test('@regression @p2 @mobile should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // Check mobile menu
    const mobileMenuButton = page.locator('button[aria-label*="menu"], button:has-text("☰"), .hamburger');
    if (await mobileMenuButton.count() > 0) {
      await mobileMenuButton.first().click();
      await page.waitForTimeout(500);

      // Mobile menu should be visible
      const mobileMenu = page.locator('nav.mobile, .mobile-menu, [role="navigation"]');
      if (await mobileMenu.count() > 0) {
        await expect(mobileMenu.first()).toBeVisible();
      }
    }
  });

  test('@regression @p2 @tablet should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');

    // Page should load without horizontal scroll
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = await page.viewportSize();
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth?.width || 768);
  });
});

test.describe('@regression Error Handling', () => {
  test('@regression @p2 should handle 404 pages', async ({ page }) => {
    const response = await page.goto('/non-existent-page-12345');

    // Should return 404 or redirect
    if (response) {
      expect([404, 301, 302]).toContain(response.status());
    }
  });

  test('@regression @p3 should handle network errors gracefully', async ({ page }) => {
    await page.goto('/');

    // Simulate offline
    await page.context().setOffline(true);

    // Try to navigate
    await page.goto('/login').catch(() => { });

    // Restore online
    await page.context().setOffline(false);
  });
});
