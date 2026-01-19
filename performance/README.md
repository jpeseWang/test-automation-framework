# Performance Testing Suite

This directory contains performance tests using Artillery to validate system performance, scalability, and reliability under various load conditions.

## Test Types

### 1. Load Test (`load-test.yml`)
**Purpose**: Verify system can handle expected production traffic

**Characteristics**:
- Simulates normal/expected user load
- Gradual ramp-up and ramp-down
- Sustained load period
- Multiple user scenarios with realistic think times

**Duration**: ~10 minutes

**When to run**:
- Before each release
- After performance optimizations
- Weekly as part of regression suite

**Success criteria**:
- Response time p95 < 500ms
- Response time p99 < 1000ms
- Error rate < 0.1%
- Sustained throughput of 20 req/sec

**Run command**:
```bash
npx artillery run performance/load-test.yml --output reports/load-test-report.json
npx artillery report reports/load-test-report.json
```

---

### 2. Stress Test (`stress-test.yml`)
**Purpose**: Identify system breaking points and maximum capacity

**Characteristics**:
- Pushes system beyond normal capacity
- Progressive load increase
- Tests graceful degradation
- Includes recovery phase

**Duration**: ~12 minutes

**When to run**:
- Before major releases
- After infrastructure changes
- Monthly capacity planning

**Success criteria**:
- System remains responsive (even if slow)
- Graceful degradation (no crashes)
- Meaningful error messages
- Full recovery after stress

**Run command**:
```bash
npx artillery run performance/stress-test.yml --output reports/stress-test-report.json
npx artillery report reports/stress-test-report.json
```

**What to monitor**:
- Point where response times become unacceptable
- Error rate progression
- Resource utilization (CPU, memory, DB connections)
- Recovery time to normal performance

---

### 3. Spike Test (`spike-test.yml`)
**Purpose**: Test system resilience to sudden traffic surges

**Characteristics**:
- Sudden dramatic load increases
- Multiple spike events
- Recovery periods between spikes
- Simulates viral traffic, flash sales, DDoS patterns

**Duration**: ~13 minutes

**When to run**:
- Before marketing campaigns
- Before product launches
- Before flash sales
- Monthly resilience testing

**Success criteria**:
- System remains available during spikes
- Auto-scaling activates appropriately
- Rate limiting protects resources
- Quick return to normal after spike
- No data loss or corruption

**Run command**:
```bash
npx artillery run performance/spike-test.yml --output reports/spike-test-report.json
npx artillery report reports/spike-test-report.json
```

**What to monitor**:
- Auto-scaling response time
- Queue depth during spikes
- Rate limiting effectiveness
- Circuit breaker activation
- Time to return to baseline

---

### 4. Soak Test (`soak-test.yml`)
**Purpose**: Identify memory leaks and resource exhaustion over extended periods

**Characteristics**:
- Extended duration (4+ hours)
- Moderate sustained load
- Realistic user sessions
- Continuous monitoring required

**Duration**: ~4 hours 20 minutes (configurable)

**When to run**:
- Before major releases
- After significant code changes
- Quarterly stability verification
- Run overnight or during off-hours

**Success criteria**:
- Consistent response times throughout
- Memory usage plateaus (no continuous growth)
- No resource exhaustion
- Stable error rate
- No disk space issues

**Run command**:
```bash
npx artillery run performance/soak-test.yml --output reports/soak-test-report.json
npx artillery report reports/soak-test-report.json
```

**What to monitor**:
- Memory usage trends (should plateau)
- CPU usage consistency
- Database connection pool
- Log file growth
- Disk I/O and space
- Response time trends (should be flat)

**Note**: For shorter soak tests, modify the `duration` parameter in the sustained load phase.

---

## Quick Start

### Prerequisites
```bash
npm install -g artillery
```

### Run All Tests
```bash
# Create reports directory
mkdir -p reports

# Run load test
npx artillery run performance/load-test.yml --output reports/load-test-report.json

# Run stress test
npx artillery run performance/stress-test.yml --output reports/stress-test-report.json

# Run spike test
npx artillery run performance/spike-test.yml --output reports/spike-test-report.json

# Run soak test (long duration - run separately)
npx artillery run performance/soak-test.yml --output reports/soak-test-report.json
```

### Generate HTML Reports
```bash
npx artillery report reports/load-test-report.json
npx artillery report reports/stress-test-report.json
npx artillery report reports/spike-test-report.json
npx artillery report reports/soak-test-report.json
```

---

## Configuration

### Update Target URL
Edit the `target` field in each test file:
```yaml
config:
  target: "http://localhost:3000"  # Change to your environment
```

### Adjust Load Levels
Modify the `arrivalRate` in phases:
```yaml
phases:
  - duration: 60
    arrivalRate: 10  # Users per second
```

### Customize Scenarios
Edit the `scenarios` section to match your application's user journeys.

---

## Understanding Results

### Key Metrics

**Response Times**:
- `p50` (median): 50% of requests faster than this
- `p95`: 95% of requests faster than this
- `p99`: 99% of requests faster than this
- `max`: Slowest request

**Throughput**:
- `scenarios.completed`: Total scenarios completed
- `http.requests`: Total HTTP requests
- `http.request_rate`: Requests per second

**Errors**:
- `http.codes.2xx`: Successful requests
- `http.codes.4xx`: Client errors
- `http.codes.5xx`: Server errors
- `errors.*`: Various error types

### Interpreting Results

**Good Performance**:
- p95 < 500ms for most requests
- p99 < 1000ms
- Error rate < 0.1%
- Consistent response times

**Warning Signs**:
- Increasing response times over duration
- Error rate > 1%
- High p99 times (> 2000ms)
- Memory/CPU continuously increasing

**Critical Issues**:
- Error rate > 5%
- Timeouts
- System crashes
- Data corruption

---

## Integration with CI/CD

### GitHub Actions Example
```yaml
name: Performance Tests

on:
  schedule:
    - cron: '0 2 * * *'  # Nightly at 2 AM
  workflow_dispatch:

jobs:
  performance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install Artillery
        run: npm install -g artillery
      
      - name: Run Load Test
        run: |
          npx artillery run performance/load-test.yml \
            --output reports/load-test-report.json
      
      - name: Generate Report
        run: npx artillery report reports/load-test-report.json
      
      - name: Upload Results
        uses: actions/upload-artifact@v3
        with:
          name: performance-reports
          path: reports/
```

---

## Best Practices

1. **Start Small**: Begin with load tests before stress/spike tests
2. **Monitor System**: Use APM tools alongside Artillery
3. **Baseline First**: Establish performance baselines
4. **Realistic Data**: Use production-like test data
5. **Isolated Environment**: Run on dedicated test infrastructure
6. **Regular Execution**: Run load tests weekly, stress/spike monthly
7. **Document Results**: Track trends over time
8. **Fix Issues**: Don't ignore performance regressions

---

## Troubleshooting

### High Error Rates
- Check application logs
- Verify database connections
- Check resource limits (memory, CPU)
- Review rate limiting settings

### Inconsistent Results
- Ensure dedicated test environment
- Run multiple times and average
- Check for background processes
- Verify network stability

### Timeouts
- Increase timeout in config
- Check application performance
- Review database query performance
- Check external service dependencies

---

## Related Documentation
- [Test Strategy](../manual/test-strategy.md) - Section 4.2.1
- [Artillery Documentation](https://www.artillery.io/docs)
- [Performance Testing Best Practices](https://www.artillery.io/docs/guides/guides/test-script-reference)
