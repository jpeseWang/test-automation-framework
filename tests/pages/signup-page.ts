import { Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';

/**
 * Signup Page Object
 * Handles all interactions with the signup/registration page
 */
export class SignupPage extends BasePage {
    // Locators
    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly submitButton: Locator;
    readonly loginLink: Locator;
    readonly pageTitle: Locator;
    readonly errorAlert: Locator;
    readonly termsCheckbox: Locator;

    constructor(page: Page) {
        super(page);
        
        // Initialize locators
        this.nameInput = page.locator('input[name="name"], input[placeholder*="Name"], input[placeholder*="Tên"]').first();
        this.emailInput = page.locator('input[type="email"]');
        this.passwordInput = page.locator('input[type="password"]').first();
        this.confirmPasswordInput = page.locator('input[type="password"]').nth(1);
        this.submitButton = page.locator('button[type="submit"]');
        this.loginLink = page.locator('a[href*="/login"]');
        this.pageTitle = page.locator('h1');
        this.errorAlert = page.locator('[role="alert"]');
        this.termsCheckbox = page.locator('input[type="checkbox"]').first();
    }

    /**
     * Navigation
     */
    async navigate(locale: string = 'vi') {
        await this.goto('/signup', locale);
    }

    /**
     * Actions
     */
    async fillName(name: string) {
        await this.nameInput.fill(name);
    }

    async fillEmail(email: string) {
        await this.emailInput.fill(email);
    }

    async fillPassword(password: string) {
        await this.passwordInput.fill(password);
    }

    async fillConfirmPassword(password: string) {
        await this.confirmPasswordInput.fill(password);
    }

    async acceptTerms() {
        if (await this.termsCheckbox.isVisible()) {
            await this.termsCheckbox.check();
        }
    }

    async fillSignupForm(name: string, email: string, password: string, confirmPassword?: string) {
        await this.fillName(name);
        await this.fillEmail(email);
        await this.fillPassword(password);
        if (confirmPassword) {
            await this.fillConfirmPassword(confirmPassword);
        } else {
            await this.fillConfirmPassword(password);
        }
        await this.acceptTerms();
    }

    async clickSubmit() {
        await this.submitButton.click();
    }

    async signup(name: string, email: string, password: string, confirmPassword?: string) {
        await this.fillSignupForm(name, email, password, confirmPassword);
        await this.clickSubmit();
    }

    async clickLogin() {
        await this.loginLink.click();
    }

    /**
     * Validations
     */
    async expectSignupPageDisplayed() {
        await this.expectVisible(this.pageTitle);
        await this.expectText(this.pageTitle, /Đăng ký|Sign up|Register/i);
    }

    async expectFormElementsVisible() {
        await this.expectVisible(this.nameInput);
        await this.expectVisible(this.emailInput);
        await this.expectVisible(this.passwordInput);
        await this.expectVisible(this.submitButton);
        await this.expectVisible(this.loginLink);
    }

    async expectValidationError(message?: string | RegExp) {
        if (message) {
            const errorMessage = this.errorAlert.filter({ hasText: message });
            await this.expectVisible(errorMessage, 5000);
        } else {
            await this.expectVisible(this.errorAlert, 5000);
        }
    }

    async expectPasswordMismatchError() {
        await this.expectValidationError(/password.*match|mật khẩu.*khớp/i);
    }

    async expectEmailAlreadyExistsError() {
        await this.expectValidationError(/email.*exists|email.*tồn tại/i);
    }

    async expectWeakPasswordError() {
        await this.expectValidationError(/password.*weak|mật khẩu.*yếu/i);
    }

    async expectLoadingState() {
        await this.expectText(this.submitButton, /Đang đăng ký|Signing up/i);
        await this.expectDisabled(this.submitButton);
    }

    async expectRedirectToVerifyEmail(timeout: number = 10000) {
        await this.waitForURL(/\/verify-email|\/verify-pending/, timeout);
    }

    async expectRedirectToLogin(timeout: number = 10000) {
        await this.waitForURL(/\/login/, timeout);
    }

    /**
     * Utility Methods
     */
    async getNameValue(): Promise<string> {
        return await this.nameInput.inputValue();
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

    async isTermsChecked(): Promise<boolean> {
        if (await this.termsCheckbox.isVisible()) {
            return await this.termsCheckbox.isChecked();
        }
        return true; // If no terms checkbox, assume it's not required
    }

    /**
     * Common Test Scenarios
     */
    async signupNewUser(email: string = `test${Date.now()}@example.com`) {
        await this.signup('Test User', email, 'TestPassword123!');
    }

    async signupWithMismatchedPasswords() {
        await this.signup('Test User', 'test@example.com', 'Password123!', 'DifferentPassword123!');
    }

    async submitEmptyForm() {
        await this.clickSubmit();
    }
}
