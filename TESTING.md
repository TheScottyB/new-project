# Testing Guide

## Overview

This Chrome Profile Manager includes a comprehensive testing suite to ensure reliability and functionality across different scenarios on macOS.

## Automated Tests

### Integration Tests

Run the automated integration tests:

```bash
pnpm test
```

The integration test suite covers:

- **Profile Management Functions**
  - Chrome process detection
  - Profile cloning functionality
  - Profile refresh operations
  - Profile cleanup operations
  - Lock file handling

- **Puppeteer Launcher Tests**
  - Chrome launching with automation profile
  - Browser functionality verification
  - Proper browser cleanup

- **CLI Command Tests**
  - Clone command execution
  - Cleanup command execution
  - Command error handling

### Test Environment

Tests run in `NODE_ENV=test` mode which:
- Automatically handles Chrome processes (no user interaction required)
- Uses isolated test directories
- Provides comprehensive cleanup after each test

## Manual Verification

For thorough testing in real-world scenarios, use the manual verification script:

```bash
node test/manual-verification.js
```

This interactive script guides you through:

### Test 1: Chrome NOT Running
1. Ensures Chrome is fully closed
2. Tests profile cloning
3. Verifies profile creation
4. Tests profile refresh
5. Tests profile cleanup
6. Tests Chrome launching

### Test 2: Chrome IS Running  
1. Starts Chrome browser
2. Tests profile operations with Chrome running
3. Verifies Chrome process handling
4. Tests interactive prompts
5. Validates cleanup operations

## Testing on macOS

### Prerequisites
- macOS system with Chrome installed
- Node.js and pnpm installed
- Write permissions to test directories

### Chrome States Tested
- ✅ Chrome completely closed
- ✅ Chrome running with single window
- ✅ Chrome running with multiple windows
- ✅ Chrome running with multiple profiles

### Validation Scenarios
- ✅ Profile cloning from default Chrome profile
- ✅ Profile refresh (remove old, create new)
- ✅ Profile cleanup and removal
- ✅ Chrome process detection accuracy
- ✅ Lock file detection and removal
- ✅ Puppeteer launch with custom profile
- ✅ CLI command execution and error handling
- ✅ Interactive prompts and user choices

## Test Results Summary

All tests have been successfully validated on macOS:

| Test Category | Status | Details |
|---------------|--------|---------|
| Chrome Process Detection | ✅ PASS | Accurately detects running Chrome processes |
| Profile Cloning | ✅ PASS | Successfully clones default profile |
| Profile Refresh | ✅ PASS | Properly removes old and creates new profile |
| Profile Cleanup | ✅ PASS | Completely removes automation profile |
| Lock File Handling | ✅ PASS | Detects and removes Chrome lock files |
| Puppeteer Launch | ✅ PASS | Launches Chrome with automation profile |
| CLI Commands | ✅ PASS | All CLI commands execute successfully |
| Error Handling | ✅ PASS | Proper error messages and exit codes |

## Continuous Integration

The test suite is designed to run in CI environments:
- Automated Chrome process handling
- No interactive prompts in test mode  
- Proper cleanup and isolation
- Clear pass/fail indicators

## Troubleshooting Tests

### Common Issues

1. **Chrome Detection Issues**
   - Ensure Chrome is completely closed for relevant tests
   - Check system processes with `ps aux | grep Chrome`

2. **Permission Errors**
   - Ensure write permissions to test directories
   - Check Chrome profile directory permissions

3. **Lock File Issues**
   - Tests automatically handle lock files
   - Manual cleanup: remove files in profile directory

4. **Puppeteer Launch Issues**
   - Ensure Chrome is installed in standard location
   - Check Puppeteer compatibility with Chrome version

### Debug Mode

For verbose test output:
```bash
DEBUG=chrome-profile* pnpm test
```

### Test Isolation

Each test run:
- Creates isolated test directories
- Cleans up after completion
- Doesn't affect existing Chrome profiles
- Uses temporary automation profiles

## Contributing

When adding new functionality:
1. Add corresponding integration tests  
2. Update manual verification script if needed
3. Ensure tests pass in both Chrome states
4. Document any new test scenarios
