# Test Tagging Quick Reference

## Quick Commands

```bash
# Smoke tests (fast, critical paths only)
npm run test:smoke

# Smoke tests on all browsers (CI)
npm run test:smoke:ci

# Full regression suite
npm run test:regression

# Regression without flaky tests
npm run test:regression:stable

# Priority-based
npm run test:p0          # Critical tests
npm run test:p1          # High priority
npm run test:p2          # Medium priority
npm run test:p3          # Low priority

# Feature-based
npm run test:auth        # Authentication tests
npm run test:api         # API tests
npm run test:visual      # Visual regression

# Exclude flaky tests
npm run test:stable

# List tests without running
npm run test:list:smoke
npm run test:list:regression
```

## Tag Categories

### Priority Tags
- `@p0` - Critical, must pass
- `@p1` - High priority
- `@p2` - Medium priority  
- `@p3` - Low priority

### Type Tags
- `@smoke` - Quick validation (5-10 min)
- `@regression` - Full feature validation
- `@e2e` - End-to-end journeys
- `@api` - API/backend tests
- `@ui` - UI-focused tests
- `@integration` - Integration tests
- `@visual` - Visual regression
- `@accessibility` - A11y tests

### Feature Tags
- `@auth` - Authentication
- `@profile` - User profile
- `@search` - Search functionality
- `@checkout` - Checkout/payment
- `@admin` - Admin features
- `@notifications` - Notifications
- `@settings` - Settings

### Platform Tags
- `@mobile` - Mobile viewport
- `@tablet` - Tablet viewport
- `@desktop` - Desktop viewport
- `@chromium-only` - Chromium specific
- `@firefox-only` - Firefox specific
- `@webkit-only` - WebKit specific

### Status Tags
- `@flaky` - Unstable, needs fix
- `@skip` - Temporarily disabled
- `@wip` - Work in progress
- `@known-issue` - Known bug

## Tag Syntax

```typescript
// Single test with tags
test('@smoke @p0 @auth Login flow', async ({ page }) => {
  // Test code
});

// Test describe with tags
test.describe('@auth @regression Authentication', () => {
  test('@smoke @p0 Login with valid credentials', async ({ page }) => {
    // Test code
  });
  
  test('@regression @p1 Login with invalid credentials', async ({ page }) => {
    // Test code
  });
});
```

## CI/CD Execution

### On Push
- Smoke tests only (Chromium)

### On Pull Request
- Smoke tests (all browsers)
- Regression tests (stable only)

### Nightly
- Full regression suite (all browsers)
- Performance tests
- Visual regression

### On-Demand
- Any tag combination

## Advanced Filtering

```bash
# AND operator (both tags required)
npx playwright test --grep "(?=.*@smoke)(?=.*@auth)"

# OR operator (either tag)
npx playwright test --grep "@smoke|@critical"

# Exclude tags
npx playwright test --grep @regression --grep-invert @flaky

# Complex combinations
npx playwright test --grep "(?=.*@p0)(?=.*@auth)" --grep-invert @flaky
```

## Best Practices

1. **Every test should have:**
   - One priority tag (`@p0`, `@p1`, `@p2`, `@p3`)
   - One type tag (`@smoke`, `@regression`, etc.)
   - One or more feature tags (`@auth`, `@profile`, etc.)

2. **Smoke tests should be:**
   - Fast (< 30 seconds each)
   - Critical functionality only
   - Stable (no `@flaky`)
   - Cross-browser compatible

3. **Tag naming:**
   - Use lowercase
   - Use hyphens for multi-word: `@known-issue`
   - Be consistent

## Examples

```typescript
// ✅ Good - properly tagged
test('@smoke @p0 @auth @e2e User can login', async ({ page }) => {
  // Critical smoke test
});

test('@regression @p1 @profile Update profile picture', async ({ page }) => {
  // Regression test
});

test('@regression @p2 @mobile @ui Mobile menu navigation', async ({ page }) => {
  // Mobile-specific regression
});

// ❌ Bad - missing tags
test('Login test', async ({ page }) => {
  // No tags!
});
```

## See Also

- [Full Tagging Guide](./test-tagging-guide.md)
- [Test Strategy](../manual/test-strategy.md)
- [CI/CD Workflows](../.github/workflows/test.yml)
