import { test, expect } from '@playwright/test';
import { describe } from 'mocha';
import { assert } from 'chai';

/**
 * Mocha Integration Example
 * Run with: npm run mocha
 * 
 * This demonstrates how to use Mocha alongside Playwright
 * for unit testing or API testing scenarios
 */

describe('Mocha Test Suite', function() {
  // Set timeout for all tests
  this.timeout(10000);

  describe('Unit Tests', () => {
    it('should perform basic assertions', () => {
      assert.equal(1 + 1, 2);
      assert.isTrue(true);
      assert.isString('hello');
    });

    it('should test array operations', () => {
      const arr = [1, 2, 3, 4, 5];
      assert.lengthOf(arr, 5);
      assert.include(arr, 3);
      assert.deepEqual(arr, [1, 2, 3, 4, 5]);
    });

    it('should test object properties', () => {
      const obj = { name: 'Test', value: 123 };
      assert.property(obj, 'name');
      assert.propertyVal(obj, 'name', 'Test');
      assert.hasAllKeys(obj, ['name', 'value']);
    });

    it('should handle async operations', async () => {
      const promise = new Promise(resolve => {
        setTimeout(() => resolve('done'), 100);
      });
      
      const result = await promise;
      assert.equal(result, 'done');
    });
  });

  describe('API Tests with Mocha', () => {
    it('should test API endpoint', async () => {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts/1');
      const data = await response.json();
      
      assert.equal(response.status, 200);
      assert.property(data, 'id');
      assert.property(data, 'title');
      assert.equal(data.userId, 1);
    });

    it('should handle multiple API calls', async () => {
      const responses = await Promise.all([
        fetch('https://jsonplaceholder.typicode.com/posts/1'),
        fetch('https://jsonplaceholder.typicode.com/posts/2'),
      ]);

      assert.equal(responses.length, 2);
      responses.forEach(response => {
        assert.equal(response.status, 200);
      });
    });
  });

  describe('Test Hooks', () => {
    let testData: any;

    before(function() {
      // Runs once before all tests in this block
      console.log('Setting up test suite');
      testData = { initialized: true };
    });

    after(function() {
      // Runs once after all tests in this block
      console.log('Cleaning up test suite');
    });

    beforeEach(function() {
      // Runs before each test
      testData.count = (testData.count || 0) + 1;
    });

    afterEach(function() {
      // Runs after each test
      console.log(`Test ${testData.count} completed`);
    });

    it('should have initialized data', () => {
      assert.isTrue(testData.initialized);
    });

    it('should increment counter', () => {
      assert.isNumber(testData.count);
      assert.isAtLeast(testData.count, 1);
    });
  });

  describe('Parameterized Tests', () => {
    const testCases = [
      { input: 2, expected: 4 },
      { input: 3, expected: 9 },
      { input: 4, expected: 16 },
      { input: 5, expected: 25 },
    ];

    testCases.forEach(({ input, expected }) => {
      it(`should calculate square of ${input} correctly`, () => {
        const result = input * input;
        assert.equal(result, expected);
      });
    });
  });

  describe('Error Handling', () => {
    it('should throw expected error', () => {
      const throwError = () => {
        throw new Error('Test error');
      };
      
      assert.throws(throwError, Error, 'Test error');
    });

    it('should not throw error', () => {
      const safeFunction = () => {
        return 'success';
      };
      
      assert.doesNotThrow(safeFunction);
    });

    it('should handle promise rejection', async () => {
      const promise = Promise.reject(new Error('Rejected'));
      
      try {
        await promise;
        assert.fail('Should have thrown error');
      } catch (error) {
        assert.instanceOf(error, Error);
        assert.equal(error.message, 'Rejected');
      }
    });
  });

  describe('Advanced Assertions', () => {
    it('should test type checking', () => {
      assert.typeOf('hello', 'string');
      assert.typeOf(123, 'number');
      assert.typeOf(true, 'boolean');
      assert.typeOf({}, 'object');
      assert.typeOf([], 'array');
    });

    it('should test comparisons', () => {
      assert.isAbove(10, 5);
      assert.isBelow(5, 10);
      assert.isAtLeast(5, 5);
      assert.isAtMost(5, 5);
    });

    it('should test matches and patterns', () => {
      assert.match('hello world', /hello/);
      assert.notMatch('hello world', /goodbye/);
    });

    it('should test closeness for floats', () => {
      assert.closeTo(1.5, 1.55, 0.1);
      assert.approximately(3.14159, 3.14, 0.01);
    });
  });
});
