import { TestUser } from './test-data';

/**
 * User Factory
 * Factory pattern for creating test users with random or predefined data
 */

export class UserFactory {
    private static counter = 0;

    /**
     * Generate a unique email address
     */
    static generateEmail(prefix: string = 'test'): string {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        return `${prefix}.${timestamp}.${random}@example.com`;
    }

    /**
     * Generate a random name
     */
    static generateName(): string {
        const firstNames = ['John', 'Jane', 'Mike', 'Sarah', 'David', 'Emily', 'Alex', 'Maria'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
        
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        
        return `${firstName} ${lastName}`;
    }

    /**
     * Generate a random phone number
     */
    static generatePhone(): string {
        const prefix = '+84';
        const number = Math.floor(Math.random() * 900000000) + 100000000;
        return `${prefix}${number}`;
    }

    /**
     * Generate a random address
     */
    static generateAddress(): string {
        const streets = ['Nguyen Hue', 'Le Loi', 'Tran Hung Dao', 'Hai Ba Trung', 'Ly Thuong Kiet'];
        const cities = ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Hue', 'Can Tho'];
        
        const streetNumber = Math.floor(Math.random() * 999) + 1;
        const street = streets[Math.floor(Math.random() * streets.length)];
        const city = cities[Math.floor(Math.random() * cities.length)];
        
        return `${streetNumber} ${street}, ${city}, Vietnam`;
    }

    /**
     * Create a basic user with random data
     */
    static createUser(overrides?: Partial<TestUser>): TestUser {
        this.counter++;
        
        return {
            name: this.generateName(),
            email: this.generateEmail(`user${this.counter}`),
            password: 'TestPassword123!',
            role: 'user',
            emailVerified: true,
            ...overrides,
        };
    }

    /**
     * Create an admin user
     */
    static createAdmin(overrides?: Partial<TestUser>): TestUser {
        return this.createUser({
            email: this.generateEmail('admin'),
            role: 'admin',
            ...overrides,
        });
    }

    /**
     * Create a merchant user
     */
    static createMerchant(overrides?: Partial<TestUser>): TestUser {
        return this.createUser({
            email: this.generateEmail('merchant'),
            role: 'merchant',
            ...overrides,
        });
    }

    /**
     * Create an unverified user
     */
    static createUnverifiedUser(overrides?: Partial<TestUser>): TestUser {
        return this.createUser({
            email: this.generateEmail('unverified'),
            emailVerified: false,
            ...overrides,
        });
    }

    /**
     * Create multiple users
     */
    static createUsers(count: number, overrides?: Partial<TestUser>): TestUser[] {
        return Array.from({ length: count }, () => this.createUser(overrides));
    }

    /**
     * Builder pattern for more complex user creation
     */
    static builder() {
        return new UserBuilder();
    }

    /**
     * Reset counter (useful for test isolation)
     */
    static resetCounter() {
        this.counter = 0;
    }
}

/**
 * User Builder
 * Builder pattern for creating users with fluent API
 */
export class UserBuilder {
    private user: Partial<TestUser> = {
        password: 'TestPassword123!',
        role: 'user',
        emailVerified: true,
    };

    withName(name: string): this {
        this.user.name = name;
        return this;
    }

    withEmail(email: string): this {
        this.user.email = email;
        return this;
    }

    withPassword(password: string): this {
        this.user.password = password;
        return this;
    }

    withRole(role: 'admin' | 'user' | 'merchant'): this {
        this.user.role = role;
        return this;
    }

    withPhone(phone: string): this {
        this.user.phone = phone;
        return this;
    }

    withAddress(address: string): this {
        this.user.address = address;
        return this;
    }

    verified(isVerified: boolean = true): this {
        this.user.emailVerified = isVerified;
        return this;
    }

    asAdmin(): this {
        this.user.role = 'admin';
        return this;
    }

    asMerchant(): this {
        this.user.role = 'merchant';
        return this;
    }

    asUser(): this {
        this.user.role = 'user';
        return this;
    }

    build(): TestUser {
        // Generate missing required fields
        if (!this.user.name) {
            this.user.name = UserFactory.generateName();
        }
        if (!this.user.email) {
            this.user.email = UserFactory.generateEmail();
        }

        return this.user as TestUser;
    }
}

// Example usage:
// const user = UserFactory.createUser();
// const admin = UserFactory.createAdmin();
// const customUser = UserFactory.builder()
//     .withName('John Doe')
//     .withEmail('john@example.com')
//     .asAdmin()
//     .verified(true)
//     .build();
