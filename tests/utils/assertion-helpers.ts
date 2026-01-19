import { expect, Locator, Page } from '@playwright/test';

/**
 * Assertion Helpers
 * Custom assertions for common test scenarios
 */

export class AssertionHelpers {
    /**
     * Assert element is visible and contains text
     */
    static async expectVisibleWithText(
        locator: Locator,
        text: string | RegExp,
        timeout: number = 5000
    ) {
        await expect(locator).toBeVisible({ timeout });
        await expect(locator).toContainText(text, { timeout });
    }

    /**
     * Assert multiple elements are visible
     */
    static async expectAllVisible(locators: Locator[], timeout: number = 5000) {
        for (const locator of locators) {
            await expect(locator).toBeVisible({ timeout });
        }
    }

    /**
     * Assert element has specific attribute value
     */
    static async expectAttribute(
        locator: Locator,
        attribute: string,
        value: string | RegExp,
        timeout: number = 5000
    ) {
        await expect(locator).toHaveAttribute(attribute, value, { timeout });
    }

    /**
     * Assert element has specific CSS class
     */
    static async expectClass(
        locator: Locator,
        className: string,
        timeout: number = 5000
    ) {
        await expect(locator).toHaveClass(new RegExp(className), { timeout });
    }

    /**
     * Assert element count matches expected
     */
    static async expectCount(
        page: Page,
        selector: string,
        expectedCount: number,
        timeout: number = 5000
    ) {
        await expect(page.locator(selector)).toHaveCount(expectedCount, { timeout });
    }

    /**
     * Assert URL contains path
     */
    static async expectURLContains(
        page: Page,
        path: string,
        timeout: number = 5000
    ) {
        await expect(page).toHaveURL(new RegExp(path), { timeout });
    }

    /**
     * Assert URL matches exact pattern
     */
    static async expectURLMatches(
        page: Page,
        pattern: RegExp,
        timeout: number = 5000
    ) {
        await expect(page).toHaveURL(pattern, { timeout });
    }

    /**
     * Assert form field has error
     */
    static async expectFormError(
        page: Page,
        fieldName: string,
        errorMessage?: string | RegExp,
        timeout: number = 5000
    ) {
        const errorLocator = page.locator(`[role="alert"]`);
        await expect(errorLocator).toBeVisible({ timeout });
        
        if (errorMessage) {
            await expect(errorLocator).toContainText(errorMessage, { timeout });
        }
    }

    /**
     * Assert toast/notification appears
     */
    static async expectToast(
        page: Page,
        message: string | RegExp,
        type: 'success' | 'error' | 'info' | 'warning' = 'success',
        timeout: number = 5000
    ) {
        const toastSelector = type === 'error' 
            ? '[role="alert"]' 
            : '[role="status"], [role="alert"]';
        
        const toast = page.locator(toastSelector).filter({ hasText: message });
        await expect(toast).toBeVisible({ timeout });
    }

    /**
     * Assert element is in loading state
     */
    static async expectLoading(
        locator: Locator,
        timeout: number = 5000
    ) {
        await expect(locator).toBeDisabled({ timeout });
        // Optionally check for loading text or spinner
        const hasLoadingText = await locator.textContent();
        if (hasLoadingText && !/loading|đang|processing/i.test(hasLoadingText)) {
            console.warn('Element is disabled but does not show loading text');
        }
    }

    /**
     * Assert element is not in loading state
     */
    static async expectNotLoading(
        locator: Locator,
        timeout: number = 5000
    ) {
        await expect(locator).toBeEnabled({ timeout });
    }

    /**
     * Assert list contains items
     */
    static async expectListNotEmpty(
        page: Page,
        listSelector: string,
        itemSelector: string,
        timeout: number = 5000
    ) {
        const list = page.locator(listSelector);
        await expect(list).toBeVisible({ timeout });
        
        const items = page.locator(itemSelector);
        const count = await items.count();
        
        if (count === 0) {
            throw new Error(`Expected list to contain items, but found 0`);
        }
    }

    /**
     * Assert element has focus
     */
    static async expectFocused(
        locator: Locator,
        timeout: number = 5000
    ) {
        await expect(locator).toBeFocused({ timeout });
    }

    /**
     * Assert checkbox/radio is checked
     */
    static async expectChecked(
        locator: Locator,
        checked: boolean = true,
        timeout: number = 5000
    ) {
        if (checked) {
            await expect(locator).toBeChecked({ timeout });
        } else {
            await expect(locator).not.toBeChecked({ timeout });
        }
    }

    /**
     * Assert element contains specific number of children
     */
    static async expectChildCount(
        locator: Locator,
        expectedCount: number,
        timeout: number = 5000
    ) {
        const children = locator.locator('> *');
        await expect(children).toHaveCount(expectedCount, { timeout });
    }

    /**
     * Assert text matches exactly (not contains)
     */
    static async expectExactText(
        locator: Locator,
        text: string,
        timeout: number = 5000
    ) {
        await expect(locator).toHaveText(text, { timeout });
    }

    /**
     * Assert element is editable
     */
    static async expectEditable(
        locator: Locator,
        editable: boolean = true,
        timeout: number = 5000
    ) {
        if (editable) {
            await expect(locator).toBeEditable({ timeout });
        } else {
            await expect(locator).not.toBeEditable({ timeout });
        }
    }

    /**
     * Assert screenshot matches baseline
     */
    static async expectScreenshotMatch(
        page: Page,
        name: string,
        options?: {
            fullPage?: boolean;
            maxDiffPixels?: number;
        }
    ) {
        await expect(page).toHaveScreenshot(`${name}.png`, {
            fullPage: options?.fullPage ?? true,
            maxDiffPixels: options?.maxDiffPixels ?? 100,
        });
    }

    /**
     * Assert API response status
     */
    static expectResponseStatus(
        response: { status: () => number },
        expectedStatus: number
    ) {
        const actualStatus = response.status();
        if (actualStatus !== expectedStatus) {
            throw new Error(
                `Expected response status ${expectedStatus}, but got ${actualStatus}`
            );
        }
    }

    /**
     * Assert API response contains data
     */
    static async expectResponseData(
        response: { json: () => Promise<any> },
        expectedData: Record<string, any>
    ) {
        const data = await response.json();
        
        for (const [key, value] of Object.entries(expectedData)) {
            if (data[key] !== value) {
                throw new Error(
                    `Expected response.${key} to be ${value}, but got ${data[key]}`
                );
            }
        }
    }

    /**
     * Soft assertion - doesn't stop test execution
     */
    static async softExpect(
        assertion: () => Promise<void>,
        errorMessage?: string
    ) {
        try {
            await assertion();
        } catch (error) {
            console.error(
                `Soft assertion failed: ${errorMessage || (error as Error).message}`
            );
        }
    }
}
