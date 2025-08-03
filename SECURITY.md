# Security Policy

## Overview
This document outlines the security measures, permissions, and best practices required to safely use the Chrome Profile Manager CLI.

## Execution Permissions and Security Considerations

### System Process Management
- **Chrome Process Detection**: The CLI uses `ps aux | grep -i "Google Chrome"` to detect running Chrome processes
- **Process Termination**: Uses `pkill -f "Google Chrome"` to force-kill Chrome processes when requested
- **Required Permissions**: Standard user permissions (no root required)
- **Security Note**: Process termination only affects Chrome processes and requires user confirmation

### Directory Access Requirements

#### Source Directory (Read Access)
- **Path**: `/Users/[username]/Library/Application Support/Google/Chrome/Default`
- **Permission**: Read access to Chrome's default profile directory
- **Purpose**: Copy existing Chrome profile data for automation use

#### Destination Directory (Read/Write/Create Access)
- **Default Path**: `./profiles` (relative to project root)
- **Configurable**: Can be specified with `-d, --destination` option
- **Permissions Required**:
  - Create directories if they don't exist
  - Read/Write access for profile copying
  - Delete access for cleanup and refresh operations

### File System Operations

#### Lock File Management
The CLI handles the following Chrome lock files:
- `SingletonLock`
- `LOCK` 
- `lockfile`
- `.lock`

**Security Note**: Lock files are only removed from user-owned Chrome profile directories

#### Profile Operations
- **Clone**: Copies entire Chrome profile directory structure
- **Refresh**: Removes existing automation profile and creates new copy
- **Cleanup**: Removes automation profile directory completely

## Environment Requirements

### Operating System
- **Platform**: macOS (hardcoded Chrome paths)
- **Chrome Installation**: Standard Chrome installation required
- **Chrome Path**: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`

### Node.js Environment
- **Version**: Node.js 22.18.0+ (managed by Volta)
- **Package Manager**: PNPM 10.14.0
- **Runtime Permissions**: Standard user permissions sufficient

## Security Best Practices

### Before Profile Operations
1. **Close Chrome**: Always close Chrome before cloning or refreshing profiles
2. **Backup**: Consider backing up important Chrome data before operations
3. **Permissions**: Ensure adequate file system permissions for target directories

### During Operations
1. **User Prompts**: Use CLI prompts to safely handle running Chrome processes
2. **Confirmation**: Confirm destructive operations (cleanup, refresh)
3. **Error Handling**: Monitor CLI output for permission or access errors

### After Operations
1. **Verification**: Verify profile operations completed successfully
2. **Testing**: Test automation profile before production use
3. **Cleanup**: Remove unused profiles to conserve disk space

## Risk Assessment

### Low Risk
- Profile cloning operations
- Chrome process detection
- Directory creation

### Medium Risk
- Chrome process termination (requires user confirmation)
- Lock file removal (automatic with warnings)

### Controlled Risk
- Profile deletion (cleanup/refresh operations with user confirmation)
- File system write operations (limited to specified directories)

## Compliance Notes

This tool follows security best practices for:
- **PNPM Package Management**: Uses locked dependency versions
- **Process Management**: Limited to Chrome processes only
- **File System Access**: Restricted to Chrome profile directories
- **User Data**: No modification of original Chrome profile

## Incident Response

If issues occur:
1. **Stop Operations**: Cancel ongoing CLI commands with Ctrl+C
2. **Check Processes**: Verify Chrome processes are properly terminated
3. **File System**: Check for incomplete operations or corrupted profiles
4. **Restore**: Use backup Chrome profile if original is affected

## Contact

For security concerns or questions about this tool's permissions and access patterns, refer to the project documentation or create an issue in the project repository.
