/**
 * Test Data Configuration
 * Centralized test data for all test scenarios
 */

export const TestUsers = {
    // Admin user
    admin: {
        name: 'Admin User',
        email: 'admin@danaangi.com',
        password: 'Admin123!',
        role: 'admin' as const,
    },

    // Regular test user
    testUser: {
        name: 'Test User',
        email: 'test@example.com',
        password: 'TestPassword123!',
        role: 'user' as const,
    },

    // Unverified user (for testing email verification flow)
    unverifiedUser: {
        name: 'Unverified User',
        email: 'unverified@example.com',
        password: 'TestPassword123!',
        role: 'user' as const,
        emailVerified: false,
    },

    // Merchant user
    merchant: {
        name: 'Merchant User',
        email: 'merchant@example.com',
        password: 'MerchantPassword123!',
        role: 'merchant' as const,
    },

    // Invalid credentials for negative testing
    invalid: {
        email: 'wrong@example.com',
        password: 'wrongpassword',
    },
} as const;

export const TestData = {
    // Valid test data
    validUser: {
        name: 'John Doe',
        email: 'john.doe@example.com',
        password: 'SecurePassword123!',
        phone: '+84123456789',
        address: '123 Test Street, Hanoi, Vietnam',
    },

    // Invalid test data for validation testing
    invalidEmail: {
        empty: '',
        invalid: 'not-an-email',
        missingAt: 'emailexample.com',
        missingDomain: 'email@',
    },

    invalidPassword: {
        empty: '',
        tooShort: '123',
        noNumber: 'PasswordOnly',
        noUppercase: 'password123!',
        noSpecialChar: 'Password123',
    },

    // Shop/Merchant data
    shop: {
        name: 'Test Restaurant',
        description: 'A test restaurant for automated testing',
        address: '456 Restaurant Street, HCMC, Vietnam',
        phone: '+84987654321',
    },

    // Menu items
    menuItem: {
        name: 'Test Dish',
        description: 'A delicious test dish',
        price: 50000,
        category: 'Main Course',
    },
} as const;

export const TestConfig = {
    // Timeouts
    timeout: {
        short: 5000,
        medium: 10000,
        long: 30000,
        api: 15000,
    },

    // Retry configuration
    retry: {
        attempts: 3,
        delay: 1000,
    },

    // URLs
    urls: {
        base: process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000',
        api: process.env.API_BASE_URL || 'http://localhost:3000/api',
    },

    // Locales
    locales: ['vi', 'en'] as const,
    defaultLocale: 'vi' as const,

    // Browser settings
    browser: {
        headless: process.env.CI === 'true',
        slowMo: process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : 0,
    },

    // Screenshot settings
    screenshot: {
        onFailure: true,
        fullPage: true,
    },

    // Video settings
    video: {
        enabled: process.env.CI === 'true',
        retainOnFailure: true,
    },
} as const;

// Environment-specific configuration
export const getEnvConfig = () => {
    const env = process.env.TEST_ENV || 'local';
    
    const configs = {
        local: {
            baseURL: 'http://localhost:3000',
            apiURL: 'http://localhost:3000/api',
        },
        staging: {
            baseURL: process.env.STAGING_URL || 'https://staging.danaangi.com',
            apiURL: process.env.STAGING_API_URL || 'https://staging.danaangi.com/api',
        },
        production: {
            baseURL: process.env.PROD_URL || 'https://danaangi.com',
            apiURL: process.env.PROD_API_URL || 'https://danaangi.com/api',
        },
    };

    return configs[env as keyof typeof configs] || configs.local;
};

// Export types for TypeScript
export type UserRole = 'admin' | 'user' | 'merchant';

export interface TestUser {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    emailVerified?: boolean;
    phone?: string;
    address?: string;
}
