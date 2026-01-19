import { test, expect } from '@playwright/test';
import path from 'path';

/**
 * Visual Regression Testing Examples
 * Uses Playwright's built-in screenshot comparison
 * @tag @visual
 */

test.describe('Visual Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Ensure consistent viewport
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test('should match homepage screenshot', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Wait for any animations to complete
    await page.waitForTimeout(500);
    
    // Take screenshot and compare
    await expect(page).toHaveScreenshot('homepage.png', {
      maxDiffPixels: 100, // Allow 100 pixels difference
      threshold: 0.2, // 20% threshold
    });
  });

  test('should match login page screenshot', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    await expect(page).toHaveScreenshot('login-page.png', {
      maxDiffPixels: 50,
    });
  });

  test('should match specific component screenshot', async ({ page }) => {
    await page.goto('/');
    
    const header = page.locator('header');
    await expect(header).toHaveScreenshot('header-component.png');
  });

  test('should match screenshot in different states', async ({ page }) => {
    await page.goto('/');
    
    // Normal state
    await expect(page).toHaveScreenshot('homepage-normal.png');
    
    // Hover state
    const button = page.locator('button').first();
    await button.hover();
    await expect(page).toHaveScreenshot('homepage-hover.png');
    
    // Focused state
    await button.focus();
    await expect(page).toHaveScreenshot('homepage-focus.png');
  });

  test('should match mobile viewport screenshot', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    await expect(page).toHaveScreenshot('homepage-mobile.png', {
      fullPage: true,
    });
  });

  test('should match tablet viewport screenshot', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 }); // iPad
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    await expect(page).toHaveScreenshot('homepage-tablet.png');
  });

  test('should match full page screenshot', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    await expect(page).toHaveScreenshot('homepage-fullpage.png', {
      fullPage: true,
    });
  });

  test('should match screenshot with masked elements', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    
    // Mask dynamic content like timestamps, user names, etc.
    await expect(page).toHaveScreenshot('dashboard.png', {
      mask: [
        page.locator('.timestamp'),
        page.locator('.user-name'),
        page.locator('.dynamic-content'),
      ],
    });
  });

  test('should match dark mode screenshot', async ({ page }) => {
    await page.goto('/');
    
    // Toggle dark mode
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
    });
    
    await page.waitForTimeout(300); // Wait for theme transition
    
    await expect(page).toHaveScreenshot('homepage-dark-mode.png');
  });

  test('should detect visual changes in form', async ({ page }) => {
    await page.goto('/signup');
    await page.waitForLoadState('networkidle');
    
    // Empty form
    await expect(page).toHaveScreenshot('signup-form-empty.png');
    
    // Filled form
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await expect(page).toHaveScreenshot('signup-form-filled.png');
    
    // Error state
    await page.click('button[type="submit"]');
    await page.waitForSelector('.error-message');
    await expect(page).toHaveScreenshot('signup-form-error.png');
  });
});

test.describe('Cross-browser Visual Tests', () => {
  test('should look consistent across browsers', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Skipping webkit for this test');
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    await expect(page).toHaveScreenshot(`homepage-${browserName}.png`, {
      maxDiffPixels: 200, // Allow more variance across browsers
    });
  });
});

test.describe('Responsive Design Tests', () => {
  const viewports = [
    { name: 'mobile', width: 375, height: 667 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'laptop', width: 1366, height: 768 },
    { name: 'desktop', width: 1920, height: 1080 },
  ];

  for (const viewport of viewports) {
    test(`should match ${viewport.name} viewport`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      await expect(page).toHaveScreenshot(`homepage-${viewport.name}.png`, {
        fullPage: true,
      });
    });
  }
});
