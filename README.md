# Test Automation Framework

> Test automation framework using Playwright, Artillery, and Mocha

A comprehensive, production-ready test automation framework featuring E2E testing, API testing, performance testing, accessibility testing, and visual regression testing with built-in CI/CD support.

## 🚀 Features

- **E2E Testing** - Full browser automation with Playwright
- **API Testing** - RESTful API testing with request interception
- **Performance Testing** - Load and stress testing with Artillery
- **Accessibility Testing** - WCAG 2.1 AA compliance testing with axe-core
- **Visual Regression** - Screenshot comparison testing
- **CI/CD Integration** - GitHub Actions workflow included
- **Multiple Browsers** - Chrome, Firefox, Safari, and mobile viewports
- **Parallel Execution** - Fast test execution with configurable workers
- **Rich Reporting** - HTML, JSON, JUnit reports
- **TypeScript** - Fully typed with IntelliSense support

## 📋 Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x
- **Git** for version control

## 🛠️ Installation

### 1. Clone and Install

```bash
git clone https://github.com/jpeseWang/test-automation-framework.git
cd test-automation-framework
npm run setup
```

This will:
- Install all dependencies
- Install Playwright browsers with system dependencies
- Create necessary directories

### 2. Environment Configuration

Copy the environment template and configure it:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Application URLs
BASE_URL=http://localhost:3000
API_BASE_URL=http://localhost:3000/api

# Test User Credentials
TEST_USER_EMAIL=test@example.com
TEST_USER_PASSWORD=TestPassword123!

# See .env.example for all available options
```

### 3. Verify Installation

```bash
# Check Playwright installation
npx playwright --version

# Run a quick test
npm run test:chromium -- tests/examples/framework-demo.spec.ts
```

## 🏃 Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run in UI mode (recommended for development)
npm run test:ui

# Run with headed browser
npm run test:headed

# Debug mode
npm run test:debug
```

### Browser-Specific Tests

```bash
# Run in specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run mobile tests
npm run test:mobile
```

### Test Categories

```bash
# E2E tests
npm run test:e2e

# API tests only
npm run test:api

# Accessibility tests
npm run test:accessibility

# Integration tests
npm run test:integration
```

### Tagged Tests

```bash
# Run smoke tests
npm run test:smoke

# Run regression tests
npm run test:regression

# Run specific test file
npx playwright test tests/e2e/auth.spec.ts

# Run tests matching pattern
npx playwright test --grep "login"
```

### View Reports

```bash
# Open HTML report
npm run test:report

# Reports are generated in reports/ directory
```

## ⚡ Performance Testing

### Run Performance Tests

```bash
# Run default artillery config
npm run perf

# Run specific scenario
npm run perf:login

# Generate detailed report
npm run perf:report performance/login.yml
```

### Artillery Configuration

Performance tests are defined in `artillery.yml` and individual scenario files in `performance/` directory.

Key metrics monitored:
- Response times (p50, p95, p99)
- Request rate and throughput
- Error rates
- Concurrent users

### Example Performance Test

```yaml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 60
      arrivalRate: 10
  
scenarios:
  - name: "User Login Flow"
    flow:
      - get:
          url: "/"
      - post:
          url: "/api/auth/login"
          json:
            email: "test@example.com"
            password: "password"
```

## 🧪 Writing Tests

### Basic E2E Test

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test('should perform action', async ({ page }) => {
    await page.goto('/');
    await page.click('button');
    await expect(page.locator('.result')).toBeVisible();
  });
});
```

### Using Page Objects

```typescript
import { test } from './fixtures';
import { expect } from '@playwright/test';

test('login with page object', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.login('user@example.com', 'password');
  await expect(loginPage.page).toHaveURL('/dashboard');
});
```

### API Testing

```typescript
import { test, expect, request } from '@playwright/test';

test('API test', async () => {
  const context = await request.newContext({
    baseURL: 'http://localhost:3000/api',
  });

  const response = await context.get('/users/me');
  expect(response.ok()).toBeTruthy();
  
  const data = await response.json();
  expect(data).toHaveProperty('id');
});
```

### Authenticated Tests

```typescript
import { test } from './fixtures';

test.use({ storageState: '.auth/user.json' });

test('authenticated test', async ({ page }) => {
  await page.goto('/dashboard');
  // User is already logged in
});
```

### Visual Regression

```typescript
import { test, expect } from '@playwright/test';

test('visual test', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveScreenshot('homepage.png');
});
```

### Accessibility Testing

```typescript
import { test } from '@playwright/test';
import { injectAxe, checkA11y } from 'axe-core/playwright';

test('accessibility test', async ({ page }) => {
  await page.goto('/');
  await injectAxe(page);
  await checkA11y(page);
});
```

## 📁 Project Structure

```
test-automation-framework/
├── .github/
│   └── workflows/
│       └── test.yml              # CI/CD pipeline
├── tests/
│   ├── fixtures.ts               # Custom test fixtures
│   ├── auth.setup.ts             # Authentication setup
│   ├── api/                      # API tests
│   │   └── api.spec.ts
│   ├── e2e/                      # End-to-end tests
│   │   ├── auth.spec.ts
│   │   └── main-flow.spec.ts
│   ├── accessibility/            # Accessibility tests
│   │   └── accessibility.spec.ts
│   ├── visual/                   # Visual regression tests
│   │   └── visual-regression.spec.ts
│   ├── examples/                 # Example tests & patterns
│   │   ├── framework-demo.spec.ts
│   │   ├── advanced-patterns.spec.ts
│   │   └── mocha-integration.mocha.spec.ts
│   ├── pages/                    # Page Object Models
│   │   ├── base-page.ts
│   │   ├── login-page.ts
│   │   └── dashboard-page.ts
│   ├── data/                     # Test data & factories
│   │   ├── test-data.ts
│   │   └── user-factory.ts
│   └── utils/                    # Helper utilities
│       ├── api-helpers.ts
│       ├── assertion-helpers.ts
│       ├── wait-helpers.ts
│       ├── global-setup.ts
│       └── global-teardown.ts
├── performance/
│   ├── login.yml                 # Performance test scenarios
│   └── processor.js              # Custom Artillery functions
├── reports/                      # Test reports (generated)
│   ├── html/
│   ├── json/
│   ├── junit/
│   └── performance/
├── playwright.config.ts          # Playwright configuration
├── artillery.yml                 # Artillery configuration
├── package.json                  # Dependencies & scripts
├── tsconfig.json                 # TypeScript configuration
├── .env.example                  # Environment template
└── README.md                     # This file
```

## 🔧 Configuration

### Playwright Configuration

Main configuration in [playwright.config.ts](playwright.config.ts):

- **Projects**: chromium, firefox, webkit, mobile-chrome, mobile-safari, api, accessibility
- **Reporters**: HTML, JSON, JUnit, list
- **Timeouts**: Configurable test, action, and navigation timeouts
- **Retries**: Automatic retry on CI
- **Workers**: Parallel execution configuration

### Environment Variables

All environment variables are documented in [.env.example](.env.example):

- `BASE_URL` - Application base URL
- `API_BASE_URL` - API endpoint URL
- `TEST_USER_EMAIL` - Test user credentials
- `CI` - CI environment flag
- `HEADLESS` - Run in headless mode
- And many more...

## 🎯 Best Practices

### 1. Use Page Object Model

Encapsulate page interactions in Page Objects:

```typescript
export class LoginPage extends BasePage {
  async login(email: string, password: string) {
    await this.fill('input[name="email"]', email);
    await this.fill('input[name="password"]', password);
    await this.click('button[type="submit"]');
  }
}
```

### 2. Use Custom Fixtures

Leverage fixtures for reusable test setup:

```typescript
export const test = base.extend({
  authenticatedPage: async ({ page }, use) => {
    // Setup authenticated session
    await use(page);
    // Cleanup
  },
});
```

### 3. Proper Waiting

Use Playwright's built-in waiting mechanisms:

```typescript
// ✅ Good - Auto-waiting
await page.click('button');
await expect(page.locator('.result')).toBeVisible();

// ❌ Bad - Hard waits
await page.waitForTimeout(3000);
```

### 4. Selectors Best Practices

Use reliable selectors in order of preference:

1. `data-testid` attributes
2. ARIA roles and labels
3. Text content
4. CSS selectors (last resort)

```typescript
// Best
await page.click('[data-testid="submit-button"]');

// Good
await page.click('button[type="submit"]');

// Avoid
await page.click('.btn.btn-primary.btn-lg');
```

### 5. Test Independence

Each test should be independent and not rely on others:

```typescript
test.beforeEach(async ({ page }) => {
  // Setup for each test
  await page.goto('/');
});

test.afterEach(async ({ page }) => {
  // Cleanup after each test
  await page.close();
});
```

### 6. Use Tags for Organization

```typescript
/**
 * @tag @smoke @critical @auth
 */
test('critical login test', async ({ page }) => {
  // Test implementation
});
```

## 🔄 CI/CD Integration

### GitHub Actions

The framework includes a complete GitHub Actions workflow in `.github/workflows/test.yml`:

- **Triggers**: Push, PR, scheduled runs, manual dispatch
- **Jobs**: Install, Lint, E2E Tests, API Tests, Accessibility, Performance
- **Matrix**: Tests run across multiple browsers
- **Artifacts**: Test reports uploaded for 30 days
- **Caching**: Playwright browsers cached for speed

### Running in CI

The tests automatically run on:
- Push to `main` or `develop` branches
- Pull requests
- Daily at 2 AM UTC (scheduled)
- Manual trigger via GitHub UI

### CI Environment Variables

Configure these secrets in your GitHub repository:

- `BASE_URL` - Application URL for testing
- `API_BASE_URL` - API endpoint URL
- `TEST_USER_EMAIL` - Test user credentials
- `TEST_USER_PASSWORD` - Test user password

## 📊 Reporting

### Available Reports

1. **HTML Report** - Interactive report with screenshots and videos
   ```bash
   npm run test:report
   ```

2. **JSON Report** - Machine-readable results
   ```
   reports/json/results.json
   ```

3. **JUnit Report** - For CI/CD integration
   ```
   reports/junit/results.xml
   ```

4. **Performance Reports** - Artillery JSON/HTML reports
   ```
   reports/performance/
   ```

### Report Features

- Test execution time
- Pass/fail status
- Screenshots on failure
- Video recordings on failure
- Trace files for debugging
- Performance metrics

## 🐛 Debugging

### Debug Mode

```bash
# Run with Playwright Inspector
npm run test:debug

# Debug specific test
npx playwright test tests/e2e/auth.spec.ts --debug
```

### VS Code Debugging

Add to `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Playwright Tests",
  "program": "${workspaceFolder}/node_modules/@playwright/test/cli.js",
  "args": ["test", "--headed", "--workers=1"],
  "console": "integratedTerminal"
}
```

### Trace Viewer

```bash
# Generate trace
npx playwright test --trace on

# View trace
npx playwright show-trace trace.zip
```

## 🤝 Contributing

### Running Tests Before Commit

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Format
npm run format

# Run tests
npm test
```

### Code Style

- Follow TypeScript best practices
- Use async/await
- Add JSDoc comments for complex functions
- Maintain consistent formatting with Prettier

## 📚 Resources

- [Playwright Documentation](https://playwright.dev)
- [Artillery Documentation](https://artillery.io/docs)
- [Mocha Documentation](https://mochajs.org)
- [Axe Accessibility Testing](https://github.com/dequelabs/axe-core)

## 🆘 Troubleshooting

### Playwright Browsers Not Installed

```bash
npx playwright install --with-deps
```

### Tests Failing in CI

1. Check environment variables are set
2. Ensure application is accessible
3. Review CI logs in GitHub Actions
4. Check trace files in artifacts

### Port Already in Use

Update `BASE_URL` in `.env` to use a different port.

### Performance Tests Failing

1. Ensure target application is running
2. Check `ARTILLERY_TARGET_URL` in `.env`
3. Review Artillery reports for bottlenecks

## 📄 License

ISC

## 👥 Support

For issues and questions:
1. Check the documentation
2. Review example tests in `tests/examples/`
3. Open an issue on GitHub
4. Contact the test automation team

---

**Built with ❤️ for reliable, scalable test automation**
