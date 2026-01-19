# Test Tagging Guide

## Overview

This guide explains how to use tags to organize and selectively run tests in the Playwright test automation framework. Tags enable efficient test execution by allowing you to run specific subsets of tests based on priority, type, or scope.

## Tag System

### Tag Syntax

Playwright supports tags using the `@` prefix in test titles:

```typescript
test('@smoke @critical Login with valid credentials', async ({ page }) => {
  // Test implementation
});

test.describe('@regression User Profile', () => {
  test('@p1 should update profile information', async ({ page }) => {
    // Test implementation
  });
});
```

### Running Tests by Tag

```bash
# Run smoke tests only
npx playwright test --grep @smoke

# Run critical tests
npx playwright test --grep @critical

# Run smoke OR critical tests
npx playwright test --grep "@smoke|@critical"

# Run smoke AND critical tests
npx playwright test --grep "(?=.*@smoke)(?=.*@critical)"

# Exclude flaky tests
npx playwright test --grep-invert @flaky

# Run P0 tests excluding flaky ones
npx playwright test --grep @p0 --grep-invert @flaky
```

## Standard Tags

### Test Priority Tags

Use priority tags to indicate test importance and execution order:

| Tag | Description | When to Run | Example |
|-----|-------------|-------------|---------|
| `@p0` | Critical path, must pass | Every commit, PR | Login, checkout, payment |
| `@p1` | High priority, core features | Every PR, nightly | User registration, profile update |
| `@p2` | Medium priority | Nightly, weekly | Advanced features, settings |
| `@p3` | Low priority, nice-to-have | Weekly, on-demand | Edge cases, cosmetic features |

**Example:**
```typescript
test('@p0 @smoke Login with valid credentials', async ({ page }) => {
  // Critical login test
});

test('@p2 User can change theme preference', async ({ page }) => {
  // Lower priority feature
});
```

---

### Test Type Tags

Categorize tests by their purpose:

| Tag | Description | Scope |
|-----|-------------|-------|
| `@smoke` | Quick validation of critical functionality | 5-10 min, critical paths only |
| `@regression` | Comprehensive feature validation | Full test suite |
| `@e2e` | End-to-end user journeys | Complete workflows |
| `@api` | API/backend testing | Service layer |
| `@ui` | UI-focused tests | Frontend components |
| `@integration` | Integration between components | Service integration |
| `@visual` | Visual regression testing | UI appearance |
| `@accessibility` | Accessibility compliance | A11y standards |
| `@performance` | Performance validation | Load/response times |

**Example:**
```typescript
test('@smoke @e2e @p0 Complete checkout flow', async ({ page }) => {
  // End-to-end smoke test
});

test('@regression @api User CRUD operations', async ({ request }) => {
  // API regression test
});
```

---

### Feature Tags

Tag tests by feature area for better organization:

| Tag | Description |
|-----|-------------|
| `@auth` | Authentication & authorization |
| `@profile` | User profile management |
| `@search` | Search functionality |
| `@checkout` | Checkout and payment |
| `@admin` | Admin panel features |
| `@notifications` | Notification system |
| `@settings` | Application settings |

**Example:**
```typescript
test.describe('@auth Authentication', () => {
  test('@smoke @p0 Login flow', async ({ page }) => {
    // Auth smoke test
  });
  
  test('@regression @p1 Password reset', async ({ page }) => {
    // Auth regression test
  });
});
```

---

### Browser/Platform Tags

Tag tests that are browser or platform-specific:

| Tag | Description |
|-----|-------------|
| `@chromium-only` | Chromium-specific tests |
| `@firefox-only` | Firefox-specific tests |
| `@webkit-only` | WebKit-specific tests |
| `@desktop` | Desktop viewport only |
| `@mobile` | Mobile viewport only |
| `@tablet` | Tablet viewport only |

**Example:**
```typescript
test('@webkit-only Safari-specific date picker', async ({ page }) => {
  // WebKit-specific test
});

test('@mobile Mobile navigation menu', async ({ page }) => {
  // Mobile-specific test
});
```

---

### Status Tags

Track test status and stability:

| Tag | Description | Action |
|-----|-------------|--------|
| `@flaky` | Unstable test, needs investigation | Exclude from CI, fix ASAP |
| `@skip` | Temporarily disabled | Document reason, track in backlog |
| `@wip` | Work in progress | Development only |
| `@known-issue` | Known bug, test expected to fail | Track with bug ticket |

**Example:**
```typescript
test('@flaky @p1 Real-time notification update', async ({ page }) => {
  // Flaky test - needs stabilization
});

test.skip('@skip @known-issue Payment with expired card', async ({ page }) => {
  // Skipped due to known backend issue #1234
});
```

---

## Tagging Best Practices

### 1. **Multiple Tags**
Combine tags for precise filtering:

```typescript
test('@smoke @p0 @auth @e2e Login and access dashboard', async ({ page }) => {
  // Smoke + Critical + Auth + E2E
});
```

### 2. **Consistent Naming**
- Use lowercase for all tags
- Use hyphens for multi-word tags: `@known-issue`, `@chromium-only`
- Be consistent across the team

### 3. **Tag Hierarchy**
Every test should have at minimum:
- **One priority tag**: `@p0`, `@p1`, `@p2`, or `@p3`
- **One type tag**: `@smoke`, `@regression`, `@e2e`, etc.
- **One or more feature tags**: `@auth`, `@profile`, etc.

**Example:**
```typescript
// ✅ Good - has priority, type, and feature tags
test('@p0 @smoke @auth Login flow', async ({ page }) => {});

// ❌ Bad - missing tags
test('Login flow', async ({ page }) => {});
```

### 4. **Smoke Test Guidelines**

Smoke tests should be:
- **Fast**: Complete in 5-10 minutes total
- **Critical**: Cover only must-work functionality
- **Stable**: No flaky tests
- **Cross-browser**: Run on all browsers

**Smoke test criteria:**
```typescript
// ✅ Good smoke test
test('@smoke @p0 @auth User can login', async ({ page }) => {
  // Quick, critical, stable
});

// ❌ Bad smoke test
test('@smoke @p2 User can customize avatar border color', async ({ page }) => {
  // Not critical enough for smoke
});
```

### 5. **Regression Test Guidelines**

Regression tests should:
- Cover all features comprehensively
- Include edge cases and error scenarios
- Be stable and maintainable
- Run nightly or before releases

```typescript
test.describe('@regression @profile User Profile', () => {
  test('@p1 Update profile information', async ({ page }) => {});
  test('@p1 Upload profile picture', async ({ page }) => {});
  test('@p2 Change email address', async ({ page }) => {});
  test('@p2 Delete account', async ({ page }) => {});
});
```

---

## CI/CD Integration

### GitHub Actions Examples

#### Smoke Tests on Every Push
```yaml
- name: Run Smoke Tests
  run: npx playwright test --grep @smoke --project=chromium
```

#### Regression Tests on PR
```yaml
- name: Run Regression Tests
  run: npx playwright test --grep @regression
```

#### Nightly Full Suite
```yaml
- name: Run All Tests
  run: npx playwright test --grep-invert @flaky
```

#### Priority-based Execution
```yaml
# P0 tests - must pass
- name: Run P0 Tests
  run: npx playwright test --grep @p0

# P1 tests - should pass
- name: Run P1 Tests
  run: npx playwright test --grep @p1
  continue-on-error: true
```

---

## NPM Scripts

Add these to `package.json`:

```json
{
  "scripts": {
    "test:smoke": "playwright test --grep @smoke",
    "test:regression": "playwright test --grep @regression",
    "test:p0": "playwright test --grep @p0",
    "test:p1": "playwright test --grep @p1",
    "test:auth": "playwright test --grep @auth",
    "test:api": "playwright test --grep @api",
    "test:e2e": "playwright test --grep @e2e",
    "test:stable": "playwright test --grep-invert @flaky",
    "test:critical": "playwright test --grep \"@p0|@critical\"",
    "test:smoke:ci": "playwright test --grep @smoke --project=chromium --project=firefox --project=webkit"
  }
}
```

---

## Tag Reporting

### View Tests by Tag

```bash
# List all smoke tests
npx playwright test --grep @smoke --list

# List all P0 tests
npx playwright test --grep @p0 --list

# Count tests by tag
npx playwright test --grep @smoke --list | wc -l
```

### Tag Coverage Report

Create a script to analyze tag coverage:

```typescript
// scripts/tag-coverage.ts
import { execSync } from 'child_process';

const tags = ['@smoke', '@regression', '@p0', '@p1', '@p2', '@p3'];

tags.forEach(tag => {
  const output = execSync(`npx playwright test --grep ${tag} --list`).toString();
  const count = output.split('\n').filter(line => line.includes('spec.ts')).length;
  console.log(`${tag}: ${count} tests`);
});
```

---

## Migration Guide

### Converting Existing Tests

**Before:**
```typescript
test('should login successfully', async ({ page }) => {
  // Test implementation
});
```

**After:**
```typescript
test('@smoke @p0 @auth @e2e should login successfully', async ({ page }) => {
  // Test implementation
});
```

### Bulk Tag Addition

Use find-and-replace with regex:

1. **Find:** `test\('(.*?)',`
2. **Replace:** `test('@p1 @regression $1',`

---

## Tag Reference Quick Sheet

```
Priority:      @p0 @p1 @p2 @p3
Type:          @smoke @regression @e2e @api @ui @integration @visual @accessibility
Feature:       @auth @profile @search @checkout @admin @notifications @settings
Browser:       @chromium-only @firefox-only @webkit-only
Platform:      @desktop @mobile @tablet
Status:        @flaky @skip @wip @known-issue
Special:       @critical @slow @data-dependent
```

---

## Examples

### Complete Test File with Tags

```typescript
import { test, expect } from '@playwright/test';

test.describe('@auth @regression Authentication', () => {
  
  test('@smoke @p0 @e2e Login with valid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'user@example.com');
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('@regression @p1 Login with invalid credentials shows error', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'user@example.com');
    await page.fill('[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    await expect(page.locator('.error')).toBeVisible();
  });

  test('@regression @p2 Password reset flow', async ({ page }) => {
    await page.goto('/forgot-password');
    await page.fill('[name="email"]', 'user@example.com');
    await page.click('button[type="submit"]');
    await expect(page.locator('.success')).toContainText('Check your email');
  });

  test('@regression @p1 @api Login API returns valid token', async ({ request }) => {
    const response = await request.post('/api/login', {
      data: {
        email: 'user@example.com',
        password: 'password123'
      }
    });
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.token).toBeTruthy();
  });
});
```

---

## Troubleshooting

### Tags Not Working?

1. **Check syntax**: Tags must start with `@` and be in the test title
2. **Check grep pattern**: Use quotes for complex patterns
3. **List tests**: Use `--list` to verify tag matching

### Too Many/Few Tests Running?

```bash
# Debug: List what will run
npx playwright test --grep @smoke --list

# Check tag combinations
npx playwright test --grep "(?=.*@smoke)(?=.*@p0)" --list
```

---

## Related Documentation

- [Playwright Test Annotations](https://playwright.dev/docs/test-annotations)
- [Test Configuration](../playwright.config.ts)
- [CI/CD Workflows](../.github/workflows/test.yml)
- [Test Strategy](../manual/test-strategy.md)
