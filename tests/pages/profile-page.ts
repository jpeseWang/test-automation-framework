import { Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';

/**
 * Profile Page Object
 * Handles all interactions with the user profile page
 */
export class ProfilePage extends BasePage {
    // Locators
    readonly pageTitle: Locator;
    readonly nameInput: Locator;
    readonly emailDisplay: Locator;
    readonly phoneInput: Locator;
    readonly addressInput: Locator;
    readonly saveButton: Locator;
    readonly cancelButton: Locator;
    readonly editButton: Locator;
    readonly avatarImage: Locator;
    readonly uploadAvatarButton: Locator;
    readonly successToast: Locator;
    readonly errorAlert: Locator;

    constructor(page: Page) {
        super(page);
        
        // Initialize locators
        this.pageTitle = page.locator('h1');
        this.nameInput = page.locator('input[name="name"], input[placeholder*="Name"], input[placeholder*="Tên"]');
        this.emailDisplay = page.locator('input[name="email"], input[type="email"]');
        this.phoneInput = page.locator('input[name="phone"], input[type="tel"]');
        this.addressInput = page.locator('input[name="address"], textarea[name="address"]');
        this.saveButton = page.locator('button[type="submit"], button:has-text("Save"), button:has-text("Lưu")');
        this.cancelButton = page.locator('button:has-text("Cancel"), button:has-text("Hủy")');
        this.editButton = page.locator('button:has-text("Edit"), button:has-text("Chỉnh sửa")');
        this.avatarImage = page.locator('img[alt*="avatar"], img[alt*="profile"]').first();
        this.uploadAvatarButton = page.locator('button:has-text("Upload"), input[type="file"]');
        this.successToast = page.locator('[role="status"]');
        this.errorAlert = page.locator('[role="alert"]');
    }

    /**
     * Navigation
     */
    async navigate(locale: string = 'vi') {
        await this.goto('/profile', locale);
    }

    /**
     * Actions
     */
    async fillName(name: string) {
        await this.nameInput.fill(name);
    }

    async fillPhone(phone: string) {
        await this.phoneInput.fill(phone);
    }

    async fillAddress(address: string) {
        await this.addressInput.fill(address);
    }

    async updateProfile(name?: string, phone?: string, address?: string) {
        if (name) await this.fillName(name);
        if (phone) await this.fillPhone(phone);
        if (address) await this.fillAddress(address);
    }

    async clickSave() {
        await this.saveButton.click();
    }

    async clickCancel() {
        await this.cancelButton.click();
    }

    async clickEdit() {
        if (await this.editButton.isVisible()) {
            await this.editButton.click();
        }
    }

    async saveProfile() {
        await this.clickSave();
    }

    async uploadAvatar(filePath: string) {
        const fileInput = this.page.locator('input[type="file"]');
        await fileInput.setInputFiles(filePath);
    }

    /**
     * Validations
     */
    async expectProfilePageDisplayed() {
        await this.expectVisible(this.pageTitle);
        await this.expectText(this.pageTitle, /Thông tin tài khoản|Profile|Account/i);
    }

    async expectProfileInfoVisible() {
        await this.expectVisible(this.nameInput);
        await this.expectVisible(this.emailDisplay);
    }

    async expectNameValue(name: string) {
        await this.expectValue(this.nameInput, name);
    }

    async expectEmailValue(email: string) {
        await this.expectValue(this.emailDisplay, email);
    }

    async expectPhoneValue(phone: string) {
        await this.expectValue(this.phoneInput, phone);
    }

    async expectSaveSuccess() {
        await this.expectSuccessToast(/saved|updated|lưu|cập nhật/i, 5000);
    }

    async expectSaveError() {
        await this.expectErrorToast(undefined, 5000);
    }

    async expectValidationError(message?: string | RegExp) {
        if (message) {
            const errorMessage = this.errorAlert.filter({ hasText: message });
            await this.expectVisible(errorMessage, 5000);
        } else {
            await this.expectVisible(this.errorAlert, 5000);
        }
    }

    async expectLoadingState() {
        await this.expectDisabled(this.saveButton);
    }

    async expectEmailDisabled() {
        await this.expectDisabled(this.emailDisplay);
    }

    async expectAvatarVisible() {
        await this.expectVisible(this.avatarImage);
    }

    /**
     * Utility Methods
     */
    async getNameValue(): Promise<string> {
        return await this.nameInput.inputValue();
    }

    async getEmailValue(): Promise<string> {
        return await this.emailDisplay.inputValue();
    }

    async getPhoneValue(): Promise<string> {
        if (await this.phoneInput.isVisible()) {
            return await this.phoneInput.inputValue();
        }
        return '';
    }

    async getAddressValue(): Promise<string> {
        if (await this.addressInput.isVisible()) {
            return await this.addressInput.inputValue();
        }
        return '';
    }

    async isSaveButtonDisabled(): Promise<boolean> {
        return await this.saveButton.isDisabled();
    }

    async isInEditMode(): Promise<boolean> {
        return await this.saveButton.isVisible();
    }

    /**
     * Common Test Scenarios
     */
    async updateNameAndSave(newName: string) {
        await this.clickEdit();
        await this.fillName(newName);
        await this.clickSave();
    }

    async updatePhoneAndSave(newPhone: string) {
        await this.clickEdit();
        await this.fillPhone(newPhone);
        await this.clickSave();
    }

    async updateAllFieldsAndSave(name: string, phone: string, address: string) {
        await this.clickEdit();
        await this.updateProfile(name, phone, address);
        await this.clickSave();
    }

    async cancelEditing() {
        await this.clickEdit();
        await this.fillName('Changed Name');
        await this.clickCancel();
    }
}
