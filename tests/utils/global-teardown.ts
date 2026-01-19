import { FullConfig } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Global Teardown
 * Runs once after all tests complete
 * - Cleanup temporary files
 * - Generate consolidated reports
 * - Cleanup test database
 */

async function globalTeardown(config: FullConfig) {
  console.log('\n🧹 Starting Global Teardown...');

  // Cleanup old auth states (optional)
  cleanupAuthStates();

  // Cleanup old test results (optional, keep last 5 runs)
  cleanupOldTestResults();

  // Database cleanup (if needed)
  if (process.env.DATABASE_URL) {
    await cleanupDatabase();
  }

  console.log('✅ Global Teardown Complete');
}

/**
 * Cleanup old auth state files
 */
function cleanupAuthStates() {
  const authDir = path.join(process.cwd(), '.auth');
  
  if (fs.existsSync(authDir)) {
    const files = fs.readdirSync(authDir);
    const oldFiles = files.filter(file => {
      const filePath = path.join(authDir, file);
      const stats = fs.statSync(filePath);
      const daysSinceModified = (Date.now() - stats.mtimeMs) / (1000 * 60 * 60 * 24);
      return daysSinceModified > 7; // Older than 7 days
    });

    oldFiles.forEach(file => {
      fs.unlinkSync(path.join(authDir, file));
    });

    if (oldFiles.length > 0) {
      console.log(`✓ Cleaned up ${oldFiles.length} old auth state file(s)`);
    }
  }
}

/**
 * Cleanup old test results
 */
function cleanupOldTestResults() {
  const resultsDir = path.join(process.cwd(), 'test-results');
  
  if (fs.existsSync(resultsDir)) {
    try {
      const files = fs.readdirSync(resultsDir);
      
      // Get directories with timestamps
      const dirs = files
        .filter(file => {
          const filePath = path.join(resultsDir, file);
          return fs.statSync(filePath).isDirectory();
        })
        .map(dir => ({
          name: dir,
          path: path.join(resultsDir, dir),
          time: fs.statSync(path.join(resultsDir, dir)).mtimeMs,
        }))
        .sort((a, b) => b.time - a.time);

      // Keep only the last 5 test runs
      const toDelete = dirs.slice(5);
      
      toDelete.forEach(dir => {
        fs.rmSync(dir.path, { recursive: true, force: true });
      });

      if (toDelete.length > 0) {
        console.log(`✓ Cleaned up ${toDelete.length} old test result folder(s)`);
      }
    } catch (error) {
      console.warn('⚠️ Could not cleanup old test results:', error instanceof Error ? error.message : String(error));
    }
  }
}

/**
 * Cleanup test database
 */
async function cleanupDatabase() {
  console.log('✓ Cleaning up test database...');
  
  try {
    // Add your database cleanup logic here
    // Examples:
    // - Drop test data
    // - Reset sequences
    // - Close connections
    
    // Example with a hypothetical DB helper:
    // const db = await connectDatabase(process.env.TEST_DATABASE_URL);
    // await db.cleanup();
    // await db.close();
    
    console.log('  Database cleanup complete');
  } catch (error) {
    console.error('  ⚠️ Database cleanup failed:', error instanceof Error ? error.message : String(error));
  }
}

export default globalTeardown;
