import { Page, Locator, expect } from '@playwright/test';

/**
 * Base Page Object class
 * All page objects should extend this class to inherit common functionality
 */
export class BasePage {
    readonly page: Page;
    readonly baseURL: string;

    constructor (page: Page) {
        this.page = page;
        this.baseURL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';
    }

    /**
     * Navigation Methods
     */
    async goto(path: string, locale: string = 'vi') {
        const url = `/${locale}${path}`;
        await this.page.goto(url);
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
    }

    async reload() {
        await this.page.reload();
    }

    /**
     * Element Interaction Methods
     */
    async click(selector: string | Locator) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await locator.click();
    }

    async fill(selector: string | Locator, value: string) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await locator.fill(value);
    }

    async type(selector: string | Locator, value: string, delay: number = 50) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await locator.pressSequentially(value, { delay });
    }

    async selectOption(selector: string | Locator, value: string) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await locator.selectOption(value);
    }

    async check(selector: string | Locator) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await locator.check();
    }

    async uncheck(selector: string | Locator) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await locator.uncheck();
    }

    /**
     * Wait Methods
     */
    async waitForSelector(selector: string, options?: { timeout?: number; state?: 'attached' | 'detached' | 'visible' | 'hidden' }) {
        if (options) {
            await this.page.waitForSelector(selector, options);
        } else {
            await this.page.waitForSelector(selector);
        }
    }

    async waitForURL(pattern: string | RegExp, timeout: number = 10000) {
        await this.page.waitForURL(pattern, { timeout });
    }

    async waitForTimeout(timeout: number) {
        await this.page.waitForTimeout(timeout);
    }

    async waitForResponse(urlPattern: string | RegExp, timeout: number = 30000) {
        return await this.page.waitForResponse(urlPattern, { timeout });
    }

    async waitForRequest(urlPattern: string | RegExp, timeout: number = 30000) {
        return await this.page.waitForRequest(urlPattern, { timeout });
    }

    /**
     * Element Query Methods
     */
    getLocator(selector: string): Locator {
        return this.page.locator(selector);
    }

    getByRole(role: 'button' | 'textbox' | 'heading' | 'link' | 'img' | 'checkbox' | 'radio' | 'alert', options?: { name?: string | RegExp; level?: number }) {
        return this.page.getByRole(role, options);
    }

    getByText(text: string | RegExp, options?: { exact?: boolean }) {
        return this.page.getByText(text, options);
    }

    getByLabel(text: string | RegExp) {
        return this.page.getByLabel(text);
    }

    getByPlaceholder(text: string | RegExp) {
        return this.page.getByPlaceholder(text);
    }

    getByTestId(testId: string) {
        return this.page.getByTestId(testId);
    }

    /**
     * Assertion Methods
     */
    async expectVisible(selector: string | Locator, timeout: number = 5000) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await expect(locator).toBeVisible({ timeout });
    }

    async expectHidden(selector: string | Locator, timeout: number = 5000) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await expect(locator).toBeHidden({ timeout });
    }

    async expectText(selector: string | Locator, text: string | RegExp, timeout: number = 5000) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await expect(locator).toContainText(text, { timeout });
    }

    async expectValue(selector: string | Locator, value: string, timeout: number = 5000) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await expect(locator).toHaveValue(value, { timeout });
    }

    async expectURL(pattern: string | RegExp, timeout: number = 5000) {
        await expect(this.page).toHaveURL(pattern, { timeout });
    }

    async expectTitle(title: string | RegExp, timeout: number = 5000) {
        await expect(this.page).toHaveTitle(title, { timeout });
    }

    async expectEnabled(selector: string | Locator, timeout: number = 5000) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await expect(locator).toBeEnabled({ timeout });
    }

    async expectDisabled(selector: string | Locator, timeout: number = 5000) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await expect(locator).toBeDisabled({ timeout });
    }

    /**
     * Utility Methods
     */
    async screenshot(name: string) {
        await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
    }

    async getCurrentURL(): Promise<string> {
        return this.page.url();
    }

    async getTitle(): Promise<string> {
        return await this.page.title();
    }

    async getText(selector: string | Locator): Promise<string> {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        return await locator.textContent() || '';
    }

    async getValue(selector: string | Locator): Promise<string> {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        return await locator.inputValue();
    }

    async isVisible(selector: string | Locator): Promise<boolean> {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        return await locator.isVisible();
    }

    async isEnabled(selector: string | Locator): Promise<boolean> {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        return await locator.isEnabled();
    }

    async isChecked(selector: string | Locator): Promise<boolean> {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        return await locator.isChecked();
    }

    async count(selector: string): Promise<number> {
        return await this.page.locator(selector).count();
    }

    /**
     * Alert/Toast Methods
     */
    async expectAlert(message: string | RegExp, timeout: number = 5000) {
        const alert = this.page.locator('[role="alert"]').filter({ hasText: message });
        await expect(alert).toBeVisible({ timeout });
    }

    async expectSuccessToast(message?: string | RegExp, timeout: number = 5000) {
        const toast = message
            ? this.page.locator('[role="status"], [role="alert"]').filter({ hasText: message })
            : this.page.locator('[role="status"], [role="alert"]').first();
        await expect(toast).toBeVisible({ timeout });
    }

    async expectErrorToast(message?: string | RegExp, timeout: number = 5000) {
        const toast = message
            ? this.page.locator('[role="alert"]').filter({ hasText: message })
            : this.page.locator('[role="alert"]').first();
        await expect(toast).toBeVisible({ timeout });
    }

    /**
     * Form Methods
     */
    async fillForm(fields: Record<string, string>) {
        for (const [selector, value] of Object.entries(fields)) {
            await this.fill(selector, value);
        }
    }

    async submitForm(submitButtonSelector: string = 'button[type="submit"]') {
        await this.click(submitButtonSelector);
    }

    /**
     * Scroll Methods
     */
    async scrollToTop() {
        await this.page.evaluate(() => window.scrollTo(0, 0));
    }

    async scrollToBottom() {
        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    }

    async scrollToElement(selector: string | Locator) {
        const locator = typeof selector === 'string' ? this.page.locator(selector) : selector;
        await locator.scrollIntoViewIfNeeded();
    }

    /**
     * Cookie/Storage Methods
     */
    async clearCookies() {
        await this.page.context().clearCookies();
    }

    async clearLocalStorage() {
        await this.page.evaluate(() => localStorage.clear());
    }

    async clearSessionStorage() {
        await this.page.evaluate(() => sessionStorage.clear());
    }

    /**
     * Debug Methods
     */
    async pause() {
        await this.page.pause();
    }

    async logConsole() {
        this.page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    }
}
