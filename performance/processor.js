/**
 * Artillery Processor
 * Custom functions for Artillery performance tests
 */

module.exports = {
  setRandomUser,
  generateTestData,
  logResponse,
  validateResponse,
};

/**
 * Set random user data
 */
function setRandomUser(requestParams, context, ee, next) {
  const userIndex = Math.floor(Math.random() * 1000);
  context.vars.email = `user${userIndex}@example.com`;
  context.vars.username = `user${userIndex}`;
  context.vars.password = `Password${userIndex}!`;
  return next();
}

/**
 * Generate random test data
 */
function generateTestData(requestParams, context, ee, next) {
  context.vars.randomId = Math.floor(Math.random() * 10000);
  context.vars.randomString = Math.random().toString(36).substring(7);
  context.vars.timestamp = Date.now();
  return next();
}

/**
 * Log response for debugging
 */
function logResponse(requestParams, response, context, ee, next) {
  if (process.env.DEBUG) {
    console.log('Response status:', response.statusCode);
    console.log('Response time:', response.timings?.end || 'N/A');
  }
  return next();
}

/**
 * Validate response custom logic
 */
function validateResponse(requestParams, response, context, ee, next) {
  if (response.statusCode >= 500) {
    console.error(`Server error: ${response.statusCode} on ${requestParams.url}`);
  }
  
  if (response.timings && response.timings.end > 5000) {
    console.warn(`Slow response: ${response.timings.end}ms on ${requestParams.url}`);
  }
  
  return next();
}
