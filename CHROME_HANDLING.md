# Chrome Process and Lock File Handling

This document describes the Chrome process detection and lock file handling functionality implemented in `profileManager.ts`.

## Features Implemented

### 1. Chrome Process Detection
- **Function**: `detectChromeProcesses()`
- **Description**: Uses `ps aux | grep -i "Google Chrome"` to detect running Chrome processes
- **Returns**: `boolean` - true if Chrome processes are detected, false otherwise

### 2. Interactive Chrome Handling
- **Function**: `handleRunningChrome()`
- **Description**: Prompts user via `inquirer` to handle running Chrome processes
- **Options**:
  - Close Chrome manually (recommended)
  - Force-kill Chrome processes using `pkill -f "Google Chrome"`
  - Continue anyway (with warning about potential issues)

### 3. Lock File Removal
- **Function**: `removeLockFiles(profilePath)`
- **Description**: Searches for and removes Chrome lock files
- **Lock files handled**:
  - `SingletonLock`
  - `LOCK`
  - `lockfile`
  - `.lock`

### 4. Combined Handler
- **Function**: `handleChromeAndLocks(profilePath?)`
- **Description**: Combines Chrome process detection and lock file removal
- **Flow**:
  1. Check for running Chrome processes
  2. If found, prompt user for action
  3. Remove any remaining lock files
  4. Confirm completion

## Integration

The Chrome handling functionality is automatically integrated into:
- `cloneDefaultProfile()` - Called before copying profile
- `refreshProfile()` - Called via `cloneDefaultProfile()`
- `cleanupProfile()` - Called before cleanup operations

## Usage

```typescript
import { handleChromeAndLocks, detectChromeProcesses } from './profileManager';

// Check if Chrome is running
const chromeRunning = detectChromeProcesses();

// Handle Chrome processes and locks before profile operations
await handleChromeAndLocks();
```

## macOS Compatibility

This implementation is specifically designed for macOS and uses:
- `ps aux` for process detection
- `pkill -f` for process termination
- macOS-specific Chrome profile paths

## Error Handling

- Gracefully handles cases where no Chrome processes are found
- Retries Chrome detection after manual close attempts
- Warns about lock files that cannot be removed
- Provides user feedback throughout the process
