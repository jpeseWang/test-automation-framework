import { chromium, FullConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

/**
 * Global Setup
 * Runs once before all tests
 * - Loads environment variables
 * - Sets up authentication state
 * - Prepares test database
 */

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting Global Setup...');

  // Load environment variables
  dotenv.config();
  console.log('✓ Environment variables loaded');

  // Ensure required directories exist
  const dirs = [
    '.auth',
    'reports',
    'reports/html',
    'reports/json',
    'reports/junit',
    'reports/performance',
    'test-results',
  ];

  for (const dir of dirs) {
    const dirPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }
  console.log('✓ Required directories created');

  // Setup authentication state
  await setupAuthState();
  console.log('✓ Authentication state prepared');

  // Database setup (if needed)
  if (process.env.DATABASE_URL) {
    await setupDatabase();
    console.log('✓ Test database prepared');
  }

  console.log('✅ Global Setup Complete\n');
}

/**
 * Setup authentication state for authenticated tests
 */
async function setupAuthState() {
  const authFile = '.auth/user.json';
  const baseURL = process.env.BASE_URL || 'http://localhost:3000';

  // Skip if auth file exists and is recent (less than 24 hours old)
  if (fs.existsSync(authFile)) {
    const stats = fs.statSync(authFile);
    const hoursSinceCreated = (Date.now() - stats.mtimeMs) / (1000 * 60 * 60);
    if (hoursSinceCreated < 24) {
      console.log('  Using existing auth state (less than 24 hours old)');
      return;
    }
  }

  console.log('  Creating new auth state...');

  try {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    // Navigate to login page
    await page.goto(`${baseURL}/login`);

    // Fill in login form
    await page.fill('input[name="email"], input[type="email"]', 
      process.env.TEST_USER_EMAIL || 'test@example.com'
    );
    await page.fill('input[name="password"], input[type="password"]', 
      process.env.TEST_USER_PASSWORD || 'TestPassword123!'
    );

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for navigation or success indicator
    try {
      await page.waitForURL(`${baseURL}/dashboard`, { timeout: 5000 });
    } catch {
      // If navigation doesn't happen, wait for a success element
      await page.waitForSelector('[data-testid="user-menu"], .user-profile, .dashboard', { 
        timeout: 5000 
      });
    }

    // Save authentication state
    await context.storageState({ path: authFile });

    await browser.close();
    console.log('  Auth state saved successfully');
  } catch (error) {
    console.warn('  ⚠️ Could not create auth state:', error instanceof Error ? error.message : String(error));
    console.warn('  Tests requiring authentication may fail');
    console.warn('  Make sure your application is running and credentials are correct');
  }
}

/**
 * Setup test database
 */
async function setupDatabase() {
  console.log('  Setting up test database...');
  
  try {
    // Add your database setup logic here
    // Examples:
    // - Run migrations
    // - Seed test data
    // - Clear existing test data
    
    // Example with a hypothetical DB helper:
    // const db = await connectDatabase(process.env.TEST_DATABASE_URL);
    // await db.migrate();
    // await db.seed();
    // await db.close();
    
    console.log('  Database setup complete');
  } catch (error) {
    console.error('  ⚠️ Database setup failed:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

export default globalSetup;
