# SyndewOS - Playwright Test Automation

Automated testing framework for SyndewOS using Playwright, organized into functional and regression test suites.

## Project Structure

```
tests/
├── functional/          # Functional test suite
│   └── home.spec.ts
├── regression/          # Regression test suite
│   └── core.spec.ts
├── pages/              # Page Object Model (POM)
│   ├── BasePage.ts
│   └── HomePage.ts
├── helpers/            # Test utilities and helpers
│   └── CommonHelpers.ts
└── fixtures/           # Test data and configuration
    └── testConfig.ts
```

## Installation

```bash
npm install
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run functional tests only
```bash
npm run test:functional
```

### Run regression tests only
```bash
npm run test:regression
```

### Run tests in headed mode (see browser)
```bash
npm run test:headed
```

### Run tests in debug mode
```bash
npm run test:debug
```

### Run tests in UI mode
```bash
npm run test:ui
```

### View test report
```bash
npm run report
```

## Test Suites

### Functional Tests (`tests/functional/`)
Tests that verify core functionality and features work as designed:
- Page loading and navigation
- User interactions
- Feature workflows
- UI component behavior

### Regression Tests (`tests/regression/`)
Tests that ensure previously working features continue to work:
- Core functionality stability
- Performance monitoring
- State persistence
- Cross-browser compatibility

## Configuration

### Playwright Config (`playwright.config.ts`)
- Runs on Chromium, Firefox, and WebKit
- Configured for parallel execution
- HTML and JUnit reporters
- Screenshot on failure
- Trace on first retry

### TypeScript Config (`tsconfig.json`)
- ES2020 target
- Path aliases for cleaner imports
- Strict mode enabled

## Test Results

Test results are saved to the `test-results/` directory:
- HTML report: `playwright-report/`
- JSON results: `test-results/results.json`
- JUnit XML: `test-results/junit.xml`
- Screenshots: `screenshots/` (on failure)

## Environment Variables

- `BASE_URL`: Base URL for the application (default: `https://syndewos.com`)
- `CI`: Set to true in CI/CD environments for strict retries and workers

## Best Practices

1. Use Page Object Model (POM) pattern for page interactions
2. Keep test data in fixtures
3. Share common helpers for repeated actions
4. Organize tests by feature/functionality
5. Keep assertions clear and specific
6. Use meaningful test names
