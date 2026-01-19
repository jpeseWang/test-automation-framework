import { Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';

/**
 * Login Page Object
 * Handles all interactions with the login page
 */
export class LoginPage extends BasePage {
    // Locators
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly submitButton: Locator;
    readonly forgotPasswordLink: Locator;
    readonly signupLink: Locator;
    readonly passwordToggleButton: Locator;
    readonly pageTitle: Locator;
    readonly errorAlert: Locator;

    constructor(page: Page) {
        super(page);
        
        // Initialize locators
        this.emailInput = page.locator('input[type="email"]');
        this.passwordInput = page.locator('input[type="password"]').first();
        this.submitButton = page.locator('button[type="submit"]');
        this.forgotPasswordLink = page.locator('a[href*="/forgot-password"]');
        this.signupLink = page.locator('a[href*="/signup"]');
        this.passwordToggleButton = page.locator('button[type="button"]').filter({ has: page.locator('svg') }).first();
        this.pageTitle = page.locator('h1');
        this.errorAlert = page.locator('[role="alert"]');
    }

    /**
     * Navigation
     */
    async navigate(locale: string = 'vi') {
        await this.goto('/login', locale);
    }

    /**
     * Actions
     */
    async fillEmail(email: string) {
        await this.emailInput.fill(email);
    }

    async fillPassword(password: string) {
        await this.passwordInput.fill(password);
    }

    async fillCredentials(email: string, password: string) {
        await this.fillEmail(email);
        await this.fillPassword(password);
    }

    async clickSubmit() {
        await this.submitButton.click();
    }

    async login(email: string, password: string) {
        await this.fillCredentials(email, password);
        await this.clickSubmit();
    }

    async togglePasswordVisibility() {
        await this.passwordToggleButton.click();
    }

    async clickForgotPassword() {
        await this.forgotPasswordLink.click();
    }

    async clickSignup() {
        await this.signupLink.click();
    }

    /**
     * Validations
     */
    async expectLoginPageDisplayed() {
        await this.expectVisible(this.pageTitle);
        await this.expectText(this.pageTitle, /Chào mừng trở lại|Welcome back/i);
    }

    async expectFormElementsVisible() {
        await this.expectVisible(this.emailInput);
        await this.expectVisible(this.passwordInput);
        await this.expectVisible(this.submitButton);
        await this.expectVisible(this.forgotPasswordLink);
        await this.expectVisible(this.signupLink);
    }

    async expectValidationError() {
        await this.expectVisible(this.errorAlert, 5000);
    }

    async expectInvalidCredentialsError() {
        const errorMessage = this.errorAlert.filter({ hasText: /Invalid|Sai|không đúng/i });
        await this.expectVisible(errorMessage, 5000);
    }

    async expectLoadingState() {
        await this.expectText(this.submitButton, /Đang đăng nhập|Logging in/i);
        await this.expectDisabled(this.submitButton);
    }

    async expectPasswordHidden() {
        await this.expectVisible(this.passwordInput);
        const type = await this.passwordInput.getAttribute('type');
        if (type !== 'password') {
            throw new Error('Password should be hidden');
        }
    }

    async expectPasswordVisible() {
        const textInput = this.page.locator('input[type="text"]').first();
        await this.expectVisible(textInput);
    }

    async expectRedirectToHome(timeout: number = 10000) {
        await this.waitForURL(/\/(vi|en)\//, timeout);
        const currentUrl = await this.getCurrentURL();
        if (currentUrl.includes('/login')) {
            throw new Error('Still on login page after successful login');
        }
    }

    async expectRedirectToVerifyPending(timeout: number = 10000) {
        await this.waitForURL(/\/verify-pending/, timeout);
    }

    /**
     * Utility Methods
     */
    async isPasswordVisible(): Promise<boolean> {
        const textInput = this.page.locator('input[type="text"]').first();
        return await textInput.isVisible();
    }

    async getEmailValue(): Promise<string> {
        return await this.emailInput.inputValue();
    }

    async getPasswordValue(): Promise<string> {
        return await this.passwordInput.inputValue();
    }

    async isSubmitButtonDisabled(): Promise<boolean> {
        return await this.submitButton.isDisabled();
    }

    /**
     * Common Test Scenarios
     */
    async loginAsTestUser() {
        await this.login('test@example.com', 'TestPassword123!');
    }

    async loginAsAdmin() {
        await this.login('admin@danaangi.com', 'Admin123!');
    }

    async loginWithInvalidCredentials() {
        await this.login('wrong@example.com', 'wrongpassword');
    }

    async submitEmptyForm() {
        await this.clickSubmit();
    }
}
