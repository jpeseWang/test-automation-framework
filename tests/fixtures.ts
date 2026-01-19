import { test as base, Page, APIRequestContext } from '@playwright/test';
import { LoginPage } from './pages/login-page';
import { SignupPage } from './pages/signup-page';
import { ProfilePage } from './pages/profile-page';
import { TestUsers } from './data/test-data';
import { APIHelpers } from './utils/api-helpers';
import { dbHelpers } from './utils/db-helpers';

/**
 * Enhanced Test Fixtures
 * Provides authenticated contexts for different user roles and page objects
 */

type TestFixtures = {
    // Page Objects
    loginPage: LoginPage;
    signupPage: SignupPage;
    profilePage: ProfilePage;

    // Authenticated contexts for different roles
    authenticatedPage: Page;
    adminPage: Page;
    merchantPage: Page;

    // API context
    apiHelpers: APIHelpers;

    // Database helpers
    dbHelpers: typeof dbHelpers;
};

export const test = base.extend<TestFixtures>({
    // Page Objects - automatically initialized with page
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    signupPage: async ({ page }, use) => {
        await use(new SignupPage(page));
    },

    profilePage: async ({ page }, use) => {
        await use(new ProfilePage(page));
    },

    // Authenticated page for regular user
    authenticatedPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        await loginPage.login(TestUsers.testUser.email, TestUsers.testUser.password);
        await loginPage.expectRedirectToHome();
        await use(page);
    },

    // Authenticated page for admin user
    adminPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        await loginPage.login(TestUsers.admin.email, TestUsers.admin.password);
        await loginPage.expectRedirectToHome();
        await use(page);
    },

    // Authenticated page for merchant user
    merchantPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        await loginPage.login(TestUsers.merchant.email, TestUsers.merchant.password);
        await loginPage.expectRedirectToHome();
        await use(page);
    },

    // API helpers
    apiHelpers: async ({ }, use) => {
        const api = new APIHelpers();
        await api.init();
        await use(api);
        await api.dispose();
    },

    // Database helpers
    dbHelpers: async ({ }, use) => {
        await dbHelpers.connect();
        await use(dbHelpers);
    // Note: We don't disconnect here to allow connection reuse
    // Disconnect will happen in global teardown
    },
});

export { expect } from '@playwright/test';

