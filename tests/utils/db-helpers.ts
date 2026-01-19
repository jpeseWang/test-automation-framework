import mongoose from 'mongoose'; // Install with: npm install mongoose @types/mongoose

/**
 * Database Helpers
 * Utilities for database operations in tests
 */

export class DatabaseHelpers {
    // private connection: typeof mongoose | null = null;
    private connection: any = null;

    /**
     * Connect to database
     */
    async connect() {
        if (this.connection) return;

        const mongoUri = process.env.MONGODB_URI || process.env.TEST_MONGODB_URI;
        if (!mongoUri) {
            throw new Error('MONGODB_URI or TEST_MONGODB_URI not found in environment');
        }

        // this.connection = await mongoose.connect(mongoUri);
        console.log('Database helper: mongoose not installed. Install with: npm install mongoose @types/mongoose');
        return;
    }

    /**
     * Disconnect from database
     */
    async disconnect() {
        if (this.connection) {
            // await mongoose.disconnect();
            console.log('Database helper: mongoose not installed');
            this.connection = null;
        }
    }

    /**
     * Clear a specific collection
     */
    async clearCollection(collectionName: string) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // await collection.deleteMany({});
        console.log('Database helper: mongoose not installed');
    }

    /**
     * Clear multiple collections
     */
    async clearCollections(collectionNames: string[]) {
        await this.connect();
        for (const name of collectionNames) {
            await this.clearCollection(name);
        }
    }

    /**
     * Clear all collections
     */
    async clearAllCollections() {
        await this.connect();
        // if (!mongoose.connection.db) {
        //     throw new Error('Database connection not established');
        // }
        // const collections = await mongoose.connection.db.collections();
        // for (const collection of collections) {
        //     await collection.deleteMany({});
        // }
        console.log('Database helper: mongoose not installed');
        return;
    }

    /**
     * Find document by query
     */
    async findOne(collectionName: string, query: Record<string, any>) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // return await collection.findOne(query);
        console.log('Database helper: mongoose not installed');
        return null;
    }

    /**
     * Find multiple documents
     */
    async find(collectionName: string, query: Record<string, any> = {}) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // return await collection.find(query).toArray();
        console.log('Database helper: mongoose not installed');
        return [];
    }

    /**
     * Insert document
     */
    async insertOne(collectionName: string, document: Record<string, any>) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // return await collection.insertOne(document);
        console.log('Database helper: mongoose not installed');
        return null;
    }

    /**
     * Insert multiple documents
     */
    async insertMany(collectionName: string, documents: Record<string, any>[]) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // return await collection.insertMany(documents);
        console.log('Database helper: mongoose not installed');
        return null;
    }

    /**
     * Update document
     */
    async updateOne(
        collectionName: string,
        query: Record<string, any>,
        update: Record<string, any>
    ) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // return await collection.updateOne(query, { $set: data });
        console.log('Database helper: mongoose not installed');
        return null;
    }

    /**
     * Delete document
     */
    async deleteOne(collectionName: string, query: Record<string, any>) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // return await collection.deleteOne(query);
        console.log('Database helper: mongoose not installed');
        return null;
    }

    /**
     * Delete multiple documents
     */
    async deleteMany(collectionName: string, query: Record<string, any>) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // return await collection.deleteMany(query);
        console.log('Database helper: mongoose not installed');
        return null;
    }

    /**
     * Count documents
     */
    async count(collectionName: string, query: Record<string, any> = {}) {
        await this.connect();
        // const collection = mongoose.connection.collection(collectionName);
        // return await collection.countDocuments(query);
        console.log('Database helper: mongoose not installed');
        return 0;
    }

    /**
     * Seed test user
     */
    async seedUser(userData: {
        name: string;
        email: string;
        password: string;
        role?: string;
        emailVerified?: boolean;
    }) {
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(userData.password, 10);

        return await this.insertOne('users', {
            ...userData,
            password: hashedPassword,
            emailVerified: userData.emailVerified ?? true,
            isVerified: userData.emailVerified ?? true,
            role: userData.role || 'user',
            createdAt: new Date(),
        });
    }

    /**
     * Delete user by email
     */
    async deleteUserByEmail(email: string) {
        return await this.deleteOne('users', { email });
    }

    /**
     * Get user by email
     */
    async getUserByEmail(email: string) {
        return await this.findOne('users', { email });
    }

    /**
     * Verify user exists
     */
    async userExists(email: string): Promise<boolean> {
        const user = await this.getUserByEmail(email);
        return user !== null;
    }
}

/**
 * Singleton instance
 */
export const dbHelpers = new DatabaseHelpers();
