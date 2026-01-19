import { Page, Locator } from '@playwright/test';

/**
 * Wait Helpers
 * Smart wait utilities with retry logic
 */

export class WaitHelpers {
    /**
     * Wait for element with custom retry logic
     */
    static async waitForElement(
        page: Page,
        selector: string,
        options: {
            timeout?: number;
            state?: 'attached' | 'detached' | 'visible' | 'hidden';
            retries?: number;
            retryDelay?: number;
        } = {}
    ): Promise<Locator> {
        const {
            timeout = 10000,
            state = 'visible',
            retries = 3,
            retryDelay = 1000,
        } = options;

        let lastError: Error | null = null;

        for (let i = 0; i < retries; i++) {
            try {
                await page.waitForSelector(selector, { timeout, state });
                return page.locator(selector);
            } catch (error) {
                lastError = error as Error;
                if (i < retries - 1) {
                    await page.waitForTimeout(retryDelay);
                }
            }
        }

        throw new Error(
            `Failed to find element "${selector}" after ${retries} retries. Last error: ${lastError?.message}`
        );
    }

    /**
     * Wait for API response with retry
     */
    static async waitForAPIResponse(
        page: Page,
        urlPattern: string | RegExp,
        options: {
            timeout?: number;
            status?: number;
            retries?: number;
        } = {}
    ) {
        const { timeout = 30000, status, retries = 3 } = options;

        let lastError: Error | null = null;

        for (let i = 0; i < retries; i++) {
            try {
                const response = await page.waitForResponse(
                    (resp) => {
                        const urlMatches =
                            typeof urlPattern === 'string'
                                ? resp.url().includes(urlPattern)
                                : urlPattern.test(resp.url());
                        const statusMatches = status ? resp.status() === status : true;
                        return urlMatches && statusMatches;
                    },
                    { timeout }
                );
                return response;
            } catch (error) {
                lastError = error as Error;
                if (i < retries - 1) {
                    await page.waitForTimeout(1000);
                }
            }
        }

        throw new Error(
            `Failed to get API response for "${urlPattern}" after ${retries} retries. Last error: ${lastError?.message}`
        );
    }

    /**
     * Wait for condition with custom predicate
     */
    static async waitForCondition(
        predicate: () => Promise<boolean> | boolean,
        options: {
            timeout?: number;
            interval?: number;
            errorMessage?: string;
        } = {}
    ): Promise<void> {
        const { timeout = 10000, interval = 500, errorMessage = 'Condition not met' } = options;

        const startTime = Date.now();

        while (Date.now() - startTime < timeout) {
            if (await predicate()) {
                return;
            }
            await new Promise((resolve) => setTimeout(resolve, interval));
        }

        throw new Error(`${errorMessage} (timeout: ${timeout}ms)`);
    }

    /**
     * Wait for element to be stable (not moving/changing)
     */
    static async waitForElementStable(
        locator: Locator,
        options: {
            timeout?: number;
            stableTime?: number;
        } = {}
    ): Promise<void> {
        const { timeout = 10000, stableTime = 500 } = options;

        const startTime = Date.now();
        let lastBoundingBox = await locator.boundingBox();
        let stableStartTime = Date.now();

        while (Date.now() - startTime < timeout) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            const currentBoundingBox = await locator.boundingBox();

            if (JSON.stringify(lastBoundingBox) === JSON.stringify(currentBoundingBox)) {
                if (Date.now() - stableStartTime >= stableTime) {
                    return;
                }
            } else {
                lastBoundingBox = currentBoundingBox;
                stableStartTime = Date.now();
            }
        }

        throw new Error(`Element did not stabilize within ${timeout}ms`);
    }

    /**
     * Wait for network idle
     */
    static async waitForNetworkIdle(
        page: Page,
        options: {
            timeout?: number;
            idleTime?: number;
        } = {}
    ): Promise<void> {
        const { timeout = 30000, idleTime = 500 } = options;

        await page.waitForLoadState('networkidle', { timeout });
        await page.waitForTimeout(idleTime);
    }

    /**
     * Wait for page navigation to complete
     */
    static async waitForNavigation(
        page: Page,
        options: {
            timeout?: number;
            waitUntil?: 'load' | 'domcontentloaded' | 'networkidle';
        } = {}
    ): Promise<void> {
        const { timeout = 30000, waitUntil = 'networkidle' } = options;

        await page.waitForLoadState(waitUntil, { timeout });
    }

    /**
     * Wait for text to appear in element
     */
    static async waitForText(
        locator: Locator,
        text: string | RegExp,
        options: {
            timeout?: number;
        } = {}
    ): Promise<void> {
        const { timeout = 10000 } = options;

        await locator.waitFor({ state: 'visible', timeout });
        
        const startTime = Date.now();
        while (Date.now() - startTime < timeout) {
            const content = await locator.textContent();
            if (content) {
                const matches =
                    typeof text === 'string'
                        ? content.includes(text)
                        : text.test(content);
                if (matches) {
                    return;
                }
            }
            await new Promise((resolve) => setTimeout(resolve, 100));
        }

        throw new Error(`Text "${text}" did not appear within ${timeout}ms`);
    }

    /**
     * Wait for element count to match
     */
    static async waitForElementCount(
        page: Page,
        selector: string,
        expectedCount: number,
        options: {
            timeout?: number;
        } = {}
    ): Promise<void> {
        const { timeout = 10000 } = options;

        const startTime = Date.now();
        while (Date.now() - startTime < timeout) {
            const count = await page.locator(selector).count();
            if (count === expectedCount) {
                return;
            }
            await new Promise((resolve) => setTimeout(resolve, 100));
        }

        const actualCount = await page.locator(selector).count();
        throw new Error(
            `Expected ${expectedCount} elements, but found ${actualCount} (timeout: ${timeout}ms)`
        );
    }

    /**
     * Retry an action until it succeeds
     */
    static async retry<T>(
        action: () => Promise<T>,
        options: {
            retries?: number;
            delay?: number;
            onRetry?: (attempt: number, error: Error) => void;
        } = {}
    ): Promise<T> {
        const { retries = 3, delay = 1000, onRetry } = options;

        let lastError: Error | null = null;

        for (let i = 0; i < retries; i++) {
            try {
                return await action();
            } catch (error) {
                lastError = error as Error;
                if (onRetry) {
                    onRetry(i + 1, lastError);
                }
                if (i < retries - 1) {
                    await new Promise((resolve) => setTimeout(resolve, delay));
                }
            }
        }

        throw new Error(
            `Action failed after ${retries} retries. Last error: ${lastError?.message}`
        );
    }
}
