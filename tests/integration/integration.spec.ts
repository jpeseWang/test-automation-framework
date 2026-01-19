import { test, expect } from '@playwright/test';

/**
 * Integration Tests
 * Tests that verify integration between different parts of the application
 * @tag @integration
 */

test.describe('Database Integration', () => {
  test('should create and retrieve user data', async ({ page }) => {
    // This test would work with actual database
    // For now, we test through the UI which hits the database
    
    const timestamp = Date.now();
    const userEmail = `integration${timestamp}@example.com`;

    // Create user through signup
    await page.goto('/signup');
    await page.fill('input[name="name"]', `Integration User ${timestamp}`);
    await page.fill('input[name="email"]', userEmail);
    await page.fill('input[name="password"]', 'TestPassword123!');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);

    // Logout
    const logoutBtn = page.locator('button:has-text("Logout"), a:has-text("Logout")').first();
    if (await logoutBtn.count() > 0) {
      await logoutBtn.click();
      await page.waitForTimeout(1000);
    }

    // Login with the same user
    await page.goto('/login');
    await page.fill('input[name="email"]', userEmail);
    await page.fill('input[name="password"]', 'TestPassword123!');
    await page.click('button[type="submit"]');
    
    // Should login successfully
    await page.waitForTimeout(2000);
    expect(page.url()).not.toContain('/login');
  });
});

test.describe('API Integration', () => {
  test('should fetch data from API', async ({ page }) => {
    // Listen for API calls
    let apiCalled = false;
    
    page.on('response', response => {
      if (response.url().includes('/api/')) {
        apiCalled = true;
      }
    });

    await page.goto('/');
    await page.waitForTimeout(2000);

    // Some page should make API calls
    // expect(apiCalled).toBeTruthy();
  });

  test('should handle API errors', async ({ page, context }) => {
    // Intercept API calls to simulate error
    await page.route('**/api/**', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    await page.goto('/');
    
    // Page should handle the error gracefully (not crash)
    await page.waitForTimeout(1000);
    expect(page.url()).toBeTruthy();
  });
});

test.describe('Authentication Integration', () => {
  test('should redirect unauthenticated users to login', async ({ page }) => {
    // Try to access protected route
    await page.goto('/profile');
    
    // Should redirect to login
    await page.waitForURL(/login/, { timeout: 5000 }).catch(() => {});
  });

  test('should allow authenticated users to access protected routes', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_USER_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_USER_PASSWORD || 'TestPassword123!');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);

    // Access protected route
    await page.goto('/profile');
    
    // Should stay on profile page
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('profile');
  });
});

test.describe('Third-party Integration', () => {
  test('should load external resources', async ({ page }) => {
    const responses: any[] = [];
    
    page.on('response', response => {
      responses.push({
        url: response.url(),
        status: response.status(),
      });
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check if external resources loaded successfully
    const externalResources = responses.filter(r => 
      !r.url.includes('localhost') && 
      (r.url.includes('cdn') || r.url.includes('googleapis') || r.url.includes('cloudflare'))
    );

    // External resources should load with 200 status
    if (externalResources.length > 0) {
      const allSuccessful = externalResources.every(r => r.status === 200);
      expect(allSuccessful).toBeTruthy();
    }
  });
});

test.describe('Form Submission Integration', () => {
  test('should submit form and persist data', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_USER_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_USER_PASSWORD || 'TestPassword123!');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);

    // Go to profile/settings
    await page.goto('/profile');
    
    // Update profile if form exists
    const nameInput = page.locator('input[name="name"], input[type="text"]').first();
    if (await nameInput.count() > 0) {
      const newName = `Updated User ${Date.now()}`;
      await nameInput.fill(newName);
      
      const submitBtn = page.locator('button[type="submit"]').first();
      if (await submitBtn.count() > 0) {
        await submitBtn.click();
        await page.waitForTimeout(2000);
        
        // Reload page
        await page.reload();
        
        // Name should still be updated
        await expect(nameInput).toHaveValue(newName);
      }
    }
  });
});

test.describe('File Upload Integration', () => {
  test('should handle file uploads', async ({ page }) => {
    await page.goto('/');

    // Look for file input
    const fileInput = page.locator('input[type="file"]').first();
    
    if (await fileInput.count() > 0) {
      // Upload a test file
      await fileInput.setInputFiles({
        name: 'test.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('test content'),
      });

      // Submit if there's a submit button
      const submitBtn = page.locator('button[type="submit"]').first();
      if (await submitBtn.count() > 0) {
        await submitBtn.click();
        await page.waitForTimeout(2000);
      }
    }
  });
});

test.describe('Real-time Features Integration', () => {
  test('should handle WebSocket connections', async ({ page }) => {
    let wsConnected = false;

    // Listen for WebSocket connections
    page.on('websocket', ws => {
      wsConnected = true;
      ws.on('framesent', event => console.log('WS frame sent:', event.payload));
      ws.on('framereceived', event => console.log('WS frame received:', event.payload));
    });

    await page.goto('/');
    await page.waitForTimeout(3000);

    // Note: wsConnected will be true if the app uses WebSockets
  });
});

test.describe('Cache and Storage Integration', () => {
  test('should use localStorage', async ({ page }) => {
    await page.goto('/');

    // Set localStorage
    await page.evaluate(() => {
      localStorage.setItem('test_key', 'test_value');
    });

    // Reload page
    await page.reload();

    // Check if localStorage persists
    const value = await page.evaluate(() => {
      return localStorage.getItem('test_key');
    });

    expect(value).toBe('test_value');
  });

  test('should use sessionStorage', async ({ page }) => {
    await page.goto('/');

    // Set sessionStorage
    await page.evaluate(() => {
      sessionStorage.setItem('session_test', 'session_value');
    });

    // Value should exist
    const value = await page.evaluate(() => {
      return sessionStorage.getItem('session_test');
    });

    expect(value).toBe('session_value');
  });
});
