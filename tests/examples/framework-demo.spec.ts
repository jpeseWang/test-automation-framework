import { test, expect } from '../fixtures';

/**
 * Example Test using the new framework
 * This demonstrates how to write tests with Page Object Model
 */

test.describe('Login Flow - Using Page Objects', () => {
    test('should successfully login with test user', async ({ loginPage }) => {
        // Navigate to login page
        await loginPage.navigate();

        // Verify page is displayed
        await loginPage.expectLoginPageDisplayed();
        await loginPage.expectFormElementsVisible();

        // Login with test user
        await loginPage.loginAsTestUser();

        // Verify redirect to home
        await loginPage.expectRedirectToHome();
    });

    test('should show error for invalid credentials', async ({ loginPage }) => {
        await loginPage.navigate();
        await loginPage.loginWithInvalidCredentials();
        await loginPage.expectInvalidCredentialsError();
    });

    test('should show validation errors for empty form', async ({ loginPage }) => {
        await loginPage.navigate();
        await loginPage.submitEmptyForm();
        await loginPage.expectValidationError();
    });

    test('should toggle password visibility', async ({ loginPage }) => {
        await loginPage.navigate();
        
        // Initially hidden
        await loginPage.expectPasswordHidden();
        
        // Toggle to show
        await loginPage.togglePasswordVisibility();
        await loginPage.expectPasswordVisible();
        
        // Toggle to hide
        await loginPage.togglePasswordVisibility();
        await loginPage.expectPasswordHidden();
    });
});

test.describe('Profile Management - Using Authenticated Context', () => {
    test('should display user profile information', async ({ authenticatedPage, profilePage }) => {
        // Navigate to profile page
        await profilePage.navigate();

        // Verify profile page is displayed
        await profilePage.expectProfilePageDisplayed();
        await profilePage.expectProfileInfoVisible();

        // Verify email is displayed and disabled
        await profilePage.expectEmailDisabled();
    });

    test('should update user name', async ({ authenticatedPage, profilePage }) => {
        await profilePage.navigate();

        // Update name
        const newName = 'Updated Test User';
        await profilePage.updateNameAndSave(newName);

        // Verify success
        await profilePage.expectSaveSuccess();
        await profilePage.expectNameValue(newName);
    });
});

test.describe('API Testing Example', () => {
    test('should create user via API', async ({ apiHelpers }) => {
        // Create user via API
        const userData = {
            name: 'API Test User',
            email: `api.test.${Date.now()}@example.com`,
            password: 'TestPassword123!',
        };

        const result = await apiHelpers.createUser(userData);
        expect(result).toBeTruthy();
        expect(result.email).toBe(userData.email);
    });

    test('should get user profile via API', async ({ apiHelpers }) => {
        // Login first
        await apiHelpers.login('test@example.com', 'TestPassword123!');

        // Get profile
        const profile = await apiHelpers.getUserProfile();
        expect(profile).toBeTruthy();
        expect(profile.email).toBe('test@example.com');
    });
});

test.describe('Using Test Data Factory', () => {
    test('should signup with generated user data', async ({ signupPage }) => {
        const { UserFactory } = await import('../data/user-factory');
        
        // Generate random user
        const user = UserFactory.createUser();

        await signupPage.navigate();
        await signupPage.signup(user.name, user.email, user.password);

        // Should redirect to verify email
        await signupPage.expectRedirectToVerifyEmail();
    });

    test('should signup with builder pattern', async ({ signupPage }) => {
        const { UserFactory } = await import('../data/user-factory');
        
        // Build custom user
        const user = UserFactory.builder()
            .withName('Custom User')
            .withEmail(`custom.${Date.now()}@example.com`)
            .withPassword('CustomPassword123!')
            .build();

        await signupPage.navigate();
        await signupPage.signup(user.name, user.email, user.password);

        await signupPage.expectRedirectToVerifyEmail();
    });
});

test.describe('Using Wait Helpers', () => {
    test('should wait for element with retry', async ({ page }) => {
        const { WaitHelpers } = await import('../utils/wait-helpers');

        await page.goto('/vi/login');

        // Wait for element with custom retry logic
        await WaitHelpers.waitForElement(page, 'h1', {
            timeout: 10000,
            state: 'visible',
            retries: 3,
        });
    });

    test('should wait for API response', async ({ page }) => {
        const { WaitHelpers } = await import('../utils/wait-helpers');

        await page.goto('/vi/login');
        
        // Fill and submit
        await page.fill('input[type="email"]', 'test@example.com');
        await page.fill('input[type="password"]', 'TestPassword123!');
        await page.click('button[type="submit"]');

        // Wait for login API response
        await WaitHelpers.waitForAPIResponse(page, /\/api\/auth\/login/, {
            timeout: 15000,
            status: 200,
        });
    });
});

test.describe('Using Assertion Helpers', () => {
    test('should use custom assertions', async ({ page }) => {
        const { AssertionHelpers } = await import('../utils/assertion-helpers');

        await page.goto('/vi/login');

        // Custom assertion for visible with text
        const title = page.locator('h1');
        await AssertionHelpers.expectVisibleWithText(title, /Chào mừng/i);

        // Assert URL contains path
        await AssertionHelpers.expectURLContains(page, '/login');
    });
});
