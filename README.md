# Chrome Profile Manager CLI

A command-line tool for managing Chrome profiles for automation testing with Puppeteer.

## Setup

This project uses:
- Node.js 22.18.0 (managed by Volta)
- pnpm 10.14.0 (package manager)
- TypeScript for development

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Build the project:
   ```bash
   pnpm run build
   ```

## Usage Examples

The CLI provides four main commands for managing Chrome profiles with detailed usage examples:

### API Usage

If you are incorporating this tool into a larger codebase, you can use the functions directly:

```typescript
import { 
  cloneDefaultProfile, 
  refreshProfile, 
  cleanupProfile, 
  launchWithAutomationProfile 
} from 'chrome-profile-manager';

// Basic profile management
async function setupAutomationEnvironment() {
  try {
    // Clone the default Chrome profile
    await cloneDefaultProfile('./custom-profiles');
    console.log('Profile cloned successfully');
    
    // Launch Chrome with the automation profile
    const browser = await launchWithAutomationProfile();
    const page = await browser.newPage();
    
    // Perform automation tasks
    await page.goto('https://example.com');
    await page.screenshot({ path: 'example.png' });
    
    await browser.close();
  } catch (error) {
    console.error('Setup failed:', error);
  }
}

// Advanced workflow with profile refresh
async function automationWorkflow() {
  const profilePath = './automation-profiles';
  
  try {
    // Refresh profile to get latest settings
    await refreshProfile(profilePath);
    
    // Launch and run automation
    const browser = await launchWithAutomationProfile();
    const page = await browser.newPage();
    
    // Your automation logic here
    await page.goto('https://your-app.com');
    // ... perform tests ...
    
    await browser.close();
    
    // Cleanup after automation (optional)
    // await cleanupProfile(profilePath);
  } catch (error) {
    console.error('Automation failed:', error);
    // Cleanup on error
    await cleanupProfile(profilePath);
  }
}
```

### Advanced Puppeteer Integration

```typescript
import puppeteer from 'puppeteer';
import { cloneDefaultProfile } from 'chrome-profile-manager';

async function customAutomationSetup() {
  // Ensure automation profile exists
  await cloneDefaultProfile();
  
  // Launch with custom Puppeteer options
  const browser = await puppeteer.launch({
    headless: false,
    userDataDir: './profiles',
    args: [
      '--profile-directory=AutomationProfile',
      '--disable-web-security',
      '--disable-features=VizDisplayCompositor'
    ]
  });
  
  const page = await browser.newPage();
  
  // Set viewport and user agent
  await page.setViewport({ width: 1280, height: 720 });
  await page.setUserAgent('Chrome Automation Bot');
  
  return { browser, page };
}
```

### CLI Commands

### Available Commands

#### `clone`
Clone the default Chrome profile to a destination directory.

```bash
pnpm run cli clone [options]
```

**Options:**
- `-d, --destination <path>`: Destination directory for the cloned profile (default: `./profiles`)

**Example:**
```bash
pnpm run cli clone -d ./my-profiles
```

#### `refresh`
Refresh the automation profile by removing the old one and cloning a fresh copy.

```bash
pnpm run cli refresh [options]
```

**Options:**
- `-d, --destination <path>`: Destination directory containing the profile to refresh (default: `./profiles`)

**Example:**
```bash
pnpm run cli refresh -d ./my-profiles
```

#### `cleanup`
Remove the automation profile and clean up associated files.

```bash
pnpm run cli cleanup [options]
```

**Options:**
- `-d, --destination <path>`: Destination directory containing the profile to clean up (default: `./profiles`)

**Example:**
```bash
pnpm run cli cleanup -d ./my-profiles
```

#### `launch`
Launch Chrome with the automation profile using Puppeteer.

```bash
pnpm run cli launch [options]
```

**Options:**
- `-w, --wait`: Keep the CLI running until Chrome is closed

**Examples:**
```bash
# Launch and exit immediately
pnpm run cli launch

# Launch and wait for browser to close
pnpm run cli launch --wait
```

### Complete CLI Workflows

#### First-Time Setup
```bash
# Build the project
pnpm run build

# Clone your Chrome profile for automation
pnpm run cli clone

# Launch Chrome with the automation profile
pnpm run cli launch --wait
```

#### Daily Development Workflow
```bash
# Refresh profile to get latest Chrome settings
pnpm run cli refresh

# Launch for automation testing
pnpm run cli launch

# When done, cleanup to save space (optional)
pnpm run cli cleanup
```

#### CI/CD Pipeline Integration
```bash
# In your CI script
pnpm install
pnpm run build
pnpm run cli clone -d ./ci-profiles
# Run your tests with the profile
pnpm run cli cleanup -d ./ci-profiles
```

### Global Installation (Optional)

To use the CLI globally, you can link it:

```bash
pnpm link --global
```

Then use it directly:
```bash
chrome-profile clone
chrome-profile refresh
chrome-profile cleanup
chrome-profile launch --wait
```

## How It Works

1. **Clone**: Copies your default Chrome profile to create an automation-ready profile
2. **Refresh**: Updates the automation profile with the latest settings from your default profile
3. **Cleanup**: Removes the automation profile to free up disk space
4. **Launch**: Starts Chrome using Puppeteer with the automation profile

The tool automatically handles:
- Detecting and managing running Chrome processes
- Removing profile lock files that could prevent operations
- Creating destination directories as needed
- Providing clear error messages and success feedback

## Error Handling

The CLI includes comprehensive error handling with appropriate exit codes:
- **Exit Code 0**: Success
- **Exit Code 1**: Error occurred

All errors are logged with descriptive messages and emoji indicators for easy identification.

## Development

### Build
```bash
pnpm run build
```

### Watch Mode
```bash
pnpm run dev
```

### Project Structure
```
src/
├── cli.ts              # Main CLI interface
├── profileManager.ts   # Chrome profile management functions
└── puppeteerLauncher.ts # Puppeteer browser launching
```

## Environment Requirements

### Operating System
- **macOS**: This tool is specifically designed for macOS
- **Chrome Path**: Uses hardcoded macOS Chrome paths:
  - Default Profile: `/Users/[username]/Library/Application Support/Google/Chrome/Default`
  - Chrome Binary: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`

### Software Dependencies
- **Node.js**: Version 22.18.0+ (managed by Volta)
- **PNPM**: Version 10.14.0 (package manager)
- **Google Chrome**: Standard Chrome installation required
- **TypeScript**: For development (included in devDependencies)

### System Permissions
- Read access to Chrome's default profile directory
- Write access to destination directories (default: `./profiles`)
- Process management permissions for Chrome process detection and termination

## Security Best Practices

Ensure proper permissions management and directory access as described in the SECURITY.md file. Handle Chrome processes with care to avoid potential conflicts.
