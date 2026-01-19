import { test, expect } from '@playwright/test';

/**
 * Advanced Playwright Test Patterns
 * Demonstrates senior-level testing techniques
 * @tag @advanced @patterns
 */

test.describe('Advanced Test Patterns', () => {
  
  test.describe('Parallel Test Execution', () => {
    test.describe.configure({ mode: 'parallel' });

    test('parallel test 1', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveTitle(/./);
    });

    test('parallel test 2', async ({ page }) => {
      await page.goto('/about');
      await expect(page).toHaveTitle(/./);
    });

    test('parallel test 3', async ({ page }) => {
      await page.goto('/contact');
      await expect(page).toHaveTitle(/./);
    });
  });

  test.describe('Serial Test Execution', () => {
    test.describe.configure({ mode: 'serial' });

    test('serial test 1 - must run first', async ({ page }) => {
      await page.goto('/');
      // Setup data for next test
    });

    test('serial test 2 - depends on test 1', async ({ page }) => {
      await page.goto('/dashboard');
      // Uses data from test 1
    });
  });

  test.describe('Conditional Tests', () => {
    test('run only in chromium', async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'This test only runs in Chromium');
      await page.goto('/chromium-specific-feature');
    });

    test('skip in webkit', async ({ page, browserName }) => {
      test.skip(browserName === 'webkit', 'Not supported in WebKit');
      await page.goto('/');
    });

    test('run only in CI', async ({ page }) => {
      test.skip(!process.env.CI, 'CI only test');
      await page.goto('/');
    });
  });

  test.describe('Test Annotations', () => {
    test('slow test', async ({ page }) => {
      test.slow(); // Triples the timeout
      await page.goto('/slow-page');
      await page.waitForTimeout(5000);
    });

    test('flaky test with retries', async ({ page }) => {
      test.fixme(true, 'Known flaky test - needs investigation');
      await page.goto('/flaky-endpoint');
    });

    test('test with custom info', async ({ page }) => {
      test.info().annotations.push({ type: 'issue', description: 'JIRA-123' });
      test.info().annotations.push({ type: 'owner', description: 'team-a' });
      await page.goto('/');
    });
  });

  test.describe('Dynamic Tests', () => {
    const testData = [
      { url: '/', expected: 'Home' },
      { url: '/about', expected: 'About' },
      { url: '/contact', expected: 'Contact' },
    ];

    for (const { url, expected } of testData) {
      test(`should load ${expected} page`, async ({ page }) => {
        await page.goto(url);
        await expect(page.locator('h1')).toContainText(expected, { ignoreCase: true });
      });
    }
  });

  test.describe('Test Fixtures and Context', () => {
    test('custom viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto('/');
      const viewport = page.viewportSize();
      expect(viewport?.width).toBe(1024);
    });

    test('custom user agent', async ({ browser }) => {
      const context = await browser.newContext({
        userAgent: 'Custom Test Agent',
      });
      const page = await context.newPage();
      await page.goto('/');
      await context.close();
    });

    test('with geolocation', async ({ browser }) => {
      const context = await browser.newContext({
        geolocation: { latitude: 37.7749, longitude: -122.4194 },
        permissions: ['geolocation'],
      });
      const page = await context.newPage();
      await page.goto('/');
      await context.close();
    });

    test('with timezone', async ({ browser }) => {
      const context = await browser.newContext({
        timezoneId: 'America/New_York',
      });
      const page = await context.newPage();
      await page.goto('/');
      await context.close();
    });
  });

  test.describe('Advanced Waiting Strategies', () => {
    test('wait for multiple conditions', async ({ page }) => {
      await page.goto('/');
      
      await Promise.all([
        page.waitForLoadState('networkidle'),
        page.waitForSelector('.main-content'),
        page.waitForFunction(() => document.fonts.ready),
      ]);
    });

    test('wait with custom condition', async ({ page }) => {
      await page.goto('/dashboard');
      
      await page.waitForFunction(() => {
        const element = document.querySelector('.status');
        return element?.textContent?.includes('loaded');
      });
    });

    test('polling wait', async ({ page }) => {
      await page.goto('/');
      
      // Poll every 500ms for up to 10 seconds
      await page.waitForFunction(
        () => document.querySelectorAll('.item').length > 5,
        { polling: 500, timeout: 10000 }
      );
    });
  });

  test.describe('Request/Response Interception', () => {
    test('mock API responses', async ({ page }) => {
      await page.route('**/api/items', async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            items: [
              { id: 1, name: 'Mocked Item 1' },
              { id: 2, name: 'Mocked Item 2' },
            ],
          }),
        });
      });

      await page.goto('/items');
      await expect(page.locator('text=Mocked Item 1')).toBeVisible();
    });

    test('abort requests', async ({ page }) => {
      await page.route('**/*.{png,jpg,jpeg,gif,svg}', route => route.abort());
      await page.goto('/');
      // Page loads without images
    });

    test('modify request headers', async ({ page }) => {
      await page.route('**/api/**', route => {
        route.continue({
          headers: {
            ...route.request().headers(),
            'X-Custom-Header': 'test-value',
          },
        });
      });

      await page.goto('/');
    });

    test('capture network activity', async ({ page }) => {
      const requests: string[] = [];
      
      page.on('request', request => {
        requests.push(request.url());
      });

      await page.goto('/');
      
      expect(requests.length).toBeGreaterThan(0);
      console.log(`Captured ${requests.length} requests`);
    });
  });

  test.describe('Multiple Tabs/Windows', () => {
    test('handle new tab', async ({ page, context }) => {
      await page.goto('/');

      const [newPage] = await Promise.all([
        context.waitForEvent('page'),
        page.click('a[target="_blank"]'),
      ]);

      await newPage.waitForLoadState();
      expect(newPage.url()).toBeTruthy();
      await newPage.close();
    });

    test('work with multiple contexts', async ({ browser }) => {
      const context1 = await browser.newContext();
      const context2 = await browser.newContext();

      const page1 = await context1.newPage();
      const page2 = await context2.newPage();

      await page1.goto('/');
      await page2.goto('/');

      // Different contexts = different sessions
      await context1.close();
      await context2.close();
    });
  });

  test.describe('File Upload/Download', () => {
    test('upload file', async ({ page }) => {
      await page.goto('/upload');

      const fileInput = page.locator('input[type="file"]');
      await fileInput.setInputFiles({
        name: 'test.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Test file content'),
      });

      await page.click('button[type="submit"]');
      await expect(page.locator('.success-message')).toBeVisible();
    });

    test('download file', async ({ page }) => {
      await page.goto('/download');

      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.click('a[download]'),
      ]);

      const path = await download.path();
      expect(path).toBeTruthy();
    });
  });

  test.describe('Custom Assertions', () => {
    test('soft assertions', async ({ page }) => {
      await page.goto('/');

      // These assertions won't stop the test
      await expect.soft(page.locator('h1')).toBeVisible();
      await expect.soft(page.locator('.header')).toBeVisible();
      await expect.soft(page.locator('.footer')).toBeVisible();

      // All soft assertions will be reported at the end
    });

    test('poll assertions', async ({ page }) => {
      await page.goto('/');

      // Poll until condition is met
      await expect.poll(async () => {
        const items = await page.locator('.item').count();
        return items;
      }).toBeGreaterThan(5);
    });
  });
});
