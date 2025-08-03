import * as fs from 'fs-extra';
import * as path from 'path';
import { execSync } from 'child_process';
import inquirer from 'inquirer';

const DEFAULT_PROFILE_PATH = '/Users/scottybe/Library/Application Support/Google/Chrome/Default';

/**
 * Detects if Chrome processes are running
 */
function detectChromeProcesses(): boolean {
    try {
        const output = execSync('ps aux | grep -i "Google Chrome" | grep -v grep', { encoding: 'utf8' });
        return output.trim().length > 0;
    } catch (error) {
        // If grep returns no matches, it exits with code 1
        return false;
    }
}

/**
 * Prompts user to handle running Chrome processes
 */
async function handleRunningChrome(forceKill: boolean = false): Promise<void> {
    if (!detectChromeProcesses()) {
        return; // No Chrome processes running
    }

    // In test or force mode, automatically kill Chrome processes
    if (forceKill || process.env.NODE_ENV === 'test') {
        console.log('🔥 Force-killing Chrome processes...');
        try {
            execSync('pkill -f "Google Chrome"', { stdio: 'inherit' });
            console.log('✅ Chrome processes terminated.');
            // Wait a moment for processes to fully terminate
            await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (error) {
            console.log('⚠️  No Chrome processes found to kill (they may have already been closed).');
        }
        return;
    }

    console.log('\n⚠️  Chrome processes detected!');
    
    const answer = await inquirer.prompt([
        {
            type: 'list',
            name: 'action',
            message: 'Chrome is currently running. What would you like to do?',
            choices: [
                { name: 'Close Chrome manually (recommended)', value: 'manual' },
                { name: 'Force-kill Chrome processes', value: 'kill' },
                { name: 'Continue anyway (may cause issues)', value: 'continue' }
            ]
        }
    ]);

    switch (answer.action) {
        case 'manual':
            console.log('\nPlease close Chrome and press Enter to continue...');
            await inquirer.prompt([{
                type: 'input',
                name: 'continue',
                message: 'Press Enter when Chrome is closed'
            }]);
            
            // Check again after user says they closed it
            if (detectChromeProcesses()) {
                console.log('\n⚠️  Chrome processes still detected. Trying again...');
                await handleRunningChrome();
            }
            break;
            
        case 'kill':
            console.log('\n🔥 Force-killing Chrome processes...');
            try {
                execSync('pkill -f "Google Chrome"', { stdio: 'inherit' });
                console.log('✅ Chrome processes terminated.');
                // Wait a moment for processes to fully terminate
                await new Promise(resolve => setTimeout(resolve, 2000));
            } catch (error) {
                console.log('⚠️  No Chrome processes found to kill (they may have already been closed).');
            }
            break;
            
        case 'continue':
            console.log('\n⚠️  Continuing with Chrome running. This may cause profile lock issues.');
            break;
    }
}

/**
 * Finds and removes Chrome lock files
 */
async function removeLockFiles(profilePath: string): Promise<void> {
    const lockFiles = [
        'SingletonLock',
        'LOCK',
        'lockfile',
        '.lock'
    ];

    const lockFilesFound: string[] = [];

    for (const lockFile of lockFiles) {
        const lockFilePath = path.join(profilePath, lockFile);
        try {
            if (await fs.pathExists(lockFilePath)) {
                await fs.remove(lockFilePath);
                lockFilesFound.push(lockFile);
            }
        } catch (error) {
            console.warn(`⚠️  Could not remove lock file ${lockFile}:`, error);
        }
    }

    if (lockFilesFound.length > 0) {
        console.log(`🔓 Removed lock files: ${lockFilesFound.join(', ')}`);
    }
}

/**
 * Handles Chrome processes and lock files before profile operations
 */
async function handleChromeAndLocks(profilePath: string = DEFAULT_PROFILE_PATH): Promise<void> {
    console.log('🔍 Checking for Chrome processes and lock files...');
    
    // First, handle running Chrome processes
    await handleRunningChrome();
    
    // Then, remove any remaining lock files
    await removeLockFiles(profilePath);
    
    console.log('✅ Chrome process and lock file check complete.');
}

async function cloneDefaultProfile(destinationDir: string): Promise<void> {
    // Handle Chrome processes and lock files before copying
    await handleChromeAndLocks();
    
    const destinationPath = path.join(destinationDir, 'AutomationProfile');
    await retryOperation(() => fs.copy(DEFAULT_PROFILE_PATH, destinationPath));
}

async function refreshProfile(destinationDir: string): Promise<void> {
    const destinationPath = path.join(destinationDir, 'AutomationProfile');
    if (await fs.pathExists(destinationPath)) {
        await retryOperation(() => fs.remove(destinationPath));
    }
    await cloneDefaultProfile(destinationDir);
}

async function cleanupProfile(destinationDir: string): Promise<void> {
    // Handle Chrome processes and lock files before cleanup
    await handleChromeAndLocks();
    
    const destinationPath = path.join(destinationDir, 'AutomationProfile');
    await retryOperation(() => fs.remove(destinationPath));
}

async function retryOperation(operation: () => Promise<void>, retries: number = 3, delay: number = 1000): Promise<void> {
    for (let attempt = 0; attempt < retries; attempt++) {
        try {
            await operation();
            return;
        } catch (error) {
            if ((error as any).code === 'EBUSY' || (error as any).code === 'EPERM') {
                if (attempt < retries - 1) {
                    await new Promise(res => setTimeout(res, delay));
                } else {
                    throw error;
                }
            } else {
                throw error;
            }
        }
    }
}

export { 
    cloneDefaultProfile, 
    refreshProfile, 
    cleanupProfile,
    handleChromeAndLocks,
    detectChromeProcesses,
    removeLockFiles
};
