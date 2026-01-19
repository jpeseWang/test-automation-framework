# Quick Start Guide

Get up and running with the test framework in 5 minutes.

## ⚡ Quick Setup

```bash
# 1. Install dependencies and browsers
npm run setup

# 2. Copy environment file
cp .env.example .env

# 3. Edit .env with your application URL
# Update BASE_URL to point to your application

# 4. Run a sample test
npm run test:chromium -- tests/examples/framework-demo.spec.ts
```

## 🎯 Your First Test

Create `tests/my-first.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

test('my first test', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  
  await expect(page).toHaveTitle(/Playwright/);
  
  await page.click('text=Get started');
  
  await expect(page).toHaveURL(/.*intro/);
});
```

Run it:

```bash
npx playwright test tests/my-first.spec.ts --headed
```

## 🏃 Common Commands

```bash
# Run all tests
npm test

# Run with UI (interactive mode)
npm run test:ui

# Run specific test file
npx playwright test tests/e2e/auth.spec.ts

# Run tests matching pattern
npx playwright test --grep "login"

# Debug a test
npx playwright test tests/my-first.spec.ts --debug

# View test report
npm run test:report
```

## 📝 Test Examples

### E2E Test with Page Object

```typescript
import { test, expect } from './fixtures';

test('login flow', async ({ loginPage, page }) => {
  await loginPage.goto();
  await loginPage.login('user@example.com', 'password');
  await expect(page).toHaveURL('/dashboard');
});
```

### API Test

```typescript
import { test, expect, request } from '@playwright/test';

test('API test', async () => {
  const context = await request.newContext();
  const response = await context.get('https://api.example.com/users/1');
  
  expect(response.ok()).toBeTruthy();
  const data = await response.json();
  expect(data.id).toBe(1);
});
```

### Performance Test

Create `performance/my-test.yml`:

```yaml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 30
      arrivalRate: 5

scenarios:
  - name: "Homepage Load"
    flow:
      - get:
          url: "/"
```

Run it:

```bash
npm run perf performance/my-test.yml
```

## 🐛 Debugging Tips

### 1. Use Playwright Inspector

```bash
npx playwright test --debug
```

### 2. Add Breakpoints in Code

```typescript
test('debug test', async ({ page }) => {
  await page.goto('/');
  await page.pause(); // Pauses execution
  await page.click('button');
});
```

### 3. View Trace

```bash
# Run with trace
npx playwright test --trace on

# Open trace viewer
npx playwright show-trace trace.zip
```

### 4. Screenshots

```typescript
test('screenshot test', async ({ page }) => {
  await page.goto('/');
  await page.screenshot({ path: 'screenshot.png' });
});
```

## 📚 Next Steps

1. **Explore Examples** - Check `tests/examples/` for patterns
2. **Read Full Docs** - See [README.md](README.md) for complete guide
3. **Setup CI/CD** - Configure GitHub Actions with your secrets
4. **Write Page Objects** - Organize tests with Page Object Model
5. **Add More Tests** - Build your test suite

## 🆘 Common Issues

### Browsers not installed

```bash
npx playwright install --with-deps
```

### Port in use

Update `BASE_URL` in `.env`

### Tests failing

1. Ensure your app is running
2. Check BASE_URL matches your app
3. Review test selectors

## 📖 Resources

- [Playwright Docs](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [API Reference](https://playwright.dev/docs/api/class-playwright)

---

**Ready to test? Run `npm run test:ui` to get started! 🚀**
