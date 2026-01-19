import { test, expect, request } from '@playwright/test';

/**
 * API Testing Examples
 * Tests REST API endpoints with authentication, validation, and error handling
 * @tag @api
 */

test.describe('API Tests', () => {
  let apiContext: Awaited<ReturnType<typeof request.newContext>>;
  let authToken: string;

  test.beforeAll(async () => {
    // Create API request context
    apiContext = await request.newContext({
      baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api',
      extraHTTPHeaders: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    // Authenticate and get token
    const response = await apiContext.post('/auth/login', {
      data: {
        email: 'test@example.com',
        password: 'TestPassword123!',
      },
    });
    
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    authToken = data.token;
  });

  test.afterAll(async () => {
    await apiContext.dispose();
  });

  test.describe('Authentication API', () => {
    test('POST /auth/login - should login with valid credentials', async () => {
      const response = await apiContext.post('/auth/login', {
        data: {
          email: 'test@example.com',
          password: 'TestPassword123!',
        },
      });

      expect(response.ok()).toBeTruthy();
      expect(response.status()).toBe(200);
      
      const data = await response.json();
      expect(data).toHaveProperty('token');
      expect(data).toHaveProperty('user');
      expect(data.user.email).toBe('test@example.com');
    });

    test('POST /auth/login - should fail with invalid credentials', async () => {
      const response = await apiContext.post('/auth/login', {
        data: {
          email: 'test@example.com',
          password: 'WrongPassword',
        },
      });

      expect(response.status()).toBe(401);
      const data = await response.json();
      expect(data).toHaveProperty('error');
    });

    test('POST /auth/login - should validate required fields', async () => {
      const response = await apiContext.post('/auth/login', {
        data: {
          email: 'test@example.com',
          // Missing password
        },
      });

      expect(response.status()).toBe(400);
      const data = await response.json();
      expect(data).toHaveProperty('error');
    });

    test('POST /auth/register - should create new user', async () => {
      const timestamp = Date.now();
      const response = await apiContext.post('/auth/register', {
        data: {
          name: 'New User',
          email: `newuser${timestamp}@example.com`,
          password: 'NewPassword123!',
        },
      });

      expect(response.status()).toBe(201);
      const data = await response.json();
      expect(data).toHaveProperty('user');
      expect(data.user.email).toBe(`newuser${timestamp}@example.com`);
    });

    test('POST /auth/logout - should logout user', async () => {
      const response = await apiContext.post('/auth/logout', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      expect(response.ok()).toBeTruthy();
    });
  });

  test.describe('User API', () => {
    test('GET /users/me - should get current user profile', async () => {
      const response = await apiContext.get('/users/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      expect(response.ok()).toBeTruthy();
      const data = await response.json();
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('email');
      expect(data).toHaveProperty('name');
    });

    test('PUT /users/me - should update user profile', async () => {
      const response = await apiContext.put('/users/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
        data: {
          name: 'Updated Name',
        },
      });

      expect(response.ok()).toBeTruthy();
      const data = await response.json();
      expect(data.name).toBe('Updated Name');
    });

    test('GET /users/:id - should get user by id', async () => {
      const response = await apiContext.get('/users/123', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      // May return 200 or 404 depending on if user exists
      expect([200, 404]).toContain(response.status());
    });
  });

  test.describe('Data API', () => {
    test('GET /items - should list items with pagination', async () => {
      const response = await apiContext.get('/items?page=1&limit=10', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      expect(response.ok()).toBeTruthy();
      const data = await response.json();
      expect(data).toHaveProperty('items');
      expect(data).toHaveProperty('total');
      expect(data).toHaveProperty('page');
      expect(Array.isArray(data.items)).toBeTruthy();
    });

    test('POST /items - should create new item', async () => {
      const response = await apiContext.post('/items', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
        data: {
          name: 'Test Item',
          description: 'Test Description',
          price: 99.99,
        },
      });

      expect(response.status()).toBe(201);
      const data = await response.json();
      expect(data).toHaveProperty('id');
      expect(data.name).toBe('Test Item');
    });

    test('GET /items/:id - should get item by id', async () => {
      const response = await apiContext.get('/items/1', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (response.ok()) {
        const data = await response.json();
        expect(data).toHaveProperty('id');
        expect(data).toHaveProperty('name');
      }
    });

    test('PUT /items/:id - should update item', async () => {
      const response = await apiContext.put('/items/1', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
        data: {
          name: 'Updated Item',
          price: 149.99,
        },
      });

      expect([200, 404]).toContain(response.status());
    });

    test('DELETE /items/:id - should delete item', async () => {
      const response = await apiContext.delete('/items/999', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      expect([200, 204, 404]).toContain(response.status());
    });
  });

  test.describe('API Performance', () => {
    test('should respond within acceptable time', async () => {
      const startTime = Date.now();
      
      const response = await apiContext.get('/items', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(response.ok()).toBeTruthy();
      expect(responseTime).toBeLessThan(1000); // Should respond in less than 1 second
    });

    test('should handle concurrent requests', async () => {
      const requests = Array(10).fill(null).map(() =>
        apiContext.get('/items', {
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        })
      );

      const responses = await Promise.all(requests);
      
      responses.forEach(response => {
        expect(response.ok()).toBeTruthy();
      });
    });
  });

  test.describe('Error Handling', () => {
    test('should handle 404 Not Found', async () => {
      const response = await apiContext.get('/nonexistent-endpoint', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      expect(response.status()).toBe(404);
    });

    test('should handle 401 Unauthorized', async () => {
      const response = await apiContext.get('/users/me');
      // Request without auth token

      expect(response.status()).toBe(401);
    });

    test('should handle malformed JSON', async () => {
      const response = await apiContext.post('/items', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        data: 'invalid json',
      });

      expect([400, 422]).toContain(response.status());
    });
  });
});
