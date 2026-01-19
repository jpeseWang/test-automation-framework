import { APIRequestContext, request } from '@playwright/test';
import { TestConfig } from '../data/test-data';

/**
 * API Helpers
 * Utilities for API testing and test data setup
 */

export class APIHelpers {
    private apiContext: APIRequestContext | null = null;
    private baseURL: string;
    private authToken: string | null = null;

    constructor (baseURL?: string) {
        this.baseURL = baseURL || TestConfig.urls.api;
    }

    /**
     * Initialize API context
     */
    async init() {
        this.apiContext = await request.newContext({
            baseURL: this.baseURL,
            extraHTTPHeaders: {
                'Content-Type': 'application/json',
            },
        });
    }

    /**
     * Set authentication token
     */
    setAuthToken(token: string) {
        this.authToken = token;
    }

    /**
     * Get headers with auth token
     */
    private getHeaders(): Record<string, string> {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (this.authToken) {
            headers['Authorization'] = `Bearer ${this.authToken}`;
        }

        return headers;
    }

    /**
     * Login and get auth token
     */
    async login(email: string, password: string): Promise<string> {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.post('/auth/login', {
            data: { email, password },
        });

        if (!response.ok()) {
            throw new Error(`Login failed: ${response.status()} ${await response.text()}`);
        }

        const data = await response.json();
        this.authToken = data.token || data.accessToken;
        if (!this.authToken) {
            throw new Error('No auth token received from login response');
        }
        return this.authToken;
    }

    /**
     * Create a user via API
     */
    async createUser(userData: {
        name: string;
        email: string;
        password: string;
        role?: string;
    }) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.post('/auth/signup', {
            data: userData,
        });

        if (!response.ok()) {
            throw new Error(`User creation failed: ${response.status()} ${await response.text()}`);
        }

        return await response.json();
    }

    /**
     * Delete a user via API
     */
    async deleteUser(userId: string) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.delete(`/users/${userId}`, {
            headers: this.getHeaders(),
        });

        return response.ok();
    }

    /**
     * Get user profile
     */
    async getUserProfile(userId?: string) {
        if (!this.apiContext) await this.init();

        const endpoint = userId ? `/users/${userId}` : '/users/me';
        const response = await this.apiContext!.get(endpoint, {
            headers: this.getHeaders(),
        });

        if (!response.ok()) {
            throw new Error(`Get user failed: ${response.status()}`);
        }

        return await response.json();
    }

    /**
     * Update user profile
     */
    async updateUserProfile(userId: string, data: Record<string, any>) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.patch(`/users/${userId}`, {
            data,
            headers: this.getHeaders(),
        });

        if (!response.ok()) {
            throw new Error(`Update user failed: ${response.status()}`);
        }

        return await response.json();
    }

    /**
     * Create a shop via API
     */
    async createShop(shopData: {
        name: string;
        description?: string;
        address?: string;
        phone?: string;
    }) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.post('/shops', {
            data: shopData,
            headers: this.getHeaders(),
        });

        if (!response.ok()) {
            throw new Error(`Shop creation failed: ${response.status()}`);
        }

        return await response.json();
    }

    /**
     * Delete a shop via API
     */
    async deleteShop(shopId: string) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.delete(`/shops/${shopId}`, {
            headers: this.getHeaders(),
        });

        return response.ok();
    }

    /**
     * Generic GET request
     */
    async get(endpoint: string, options?: { params?: Record<string, string> }) {
        if (!this.apiContext) await this.init();

        const url = options?.params
            ? `${endpoint}?${new URLSearchParams(options.params).toString()}`
            : endpoint;

        const response = await this.apiContext!.get(url, {
            headers: this.getHeaders(),
        });

        return {
            status: response.status(),
            ok: response.ok(),
            data: response.ok() ? await response.json() : null,
            response,
        };
    }

    /**
     * Generic POST request
     */
    async post(endpoint: string, data?: any) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.post(endpoint, {
            data,
            headers: this.getHeaders(),
        });

        return {
            status: response.status(),
            ok: response.ok(),
            data: response.ok() ? await response.json() : null,
            response,
        };
    }

    /**
     * Generic PUT request
     */
    async put(endpoint: string, data?: any) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.put(endpoint, {
            data,
            headers: this.getHeaders(),
        });

        return {
            status: response.status(),
            ok: response.ok(),
            data: response.ok() ? await response.json() : null,
            response,
        };
    }

    /**
     * Generic PATCH request
     */
    async patch(endpoint: string, data?: any) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.patch(endpoint, {
            data,
            headers: this.getHeaders(),
        });

        return {
            status: response.status(),
            ok: response.ok(),
            data: response.ok() ? await response.json() : null,
            response,
        };
    }

    /**
     * Generic DELETE request
     */
    async delete(endpoint: string) {
        if (!this.apiContext) await this.init();

        const response = await this.apiContext!.delete(endpoint, {
            headers: this.getHeaders(),
        });

        return {
            status: response.status(),
            ok: response.ok(),
            data: response.ok() ? await response.json() : null,
            response,
        };
    }

    /**
     * Dispose API context
     */
    async dispose() {
        if (this.apiContext) {
            await this.apiContext.dispose();
            this.apiContext = null;
        }
    }
}

/**
 * Singleton instance for easy access
 */
export const apiHelpers = new APIHelpers();
