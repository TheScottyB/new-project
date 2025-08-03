#!/usr/bin/env node

import { Command } from 'commander';
import * as path from 'path';
import * as fs from 'fs-extra';
import { 
    cloneDefaultProfile, 
    refreshProfile, 
    cleanupProfile 
} from './profileManager';
import { launchWithAutomationProfile } from './puppeteerLauncher';

const program = new Command();

// Default destination directory for profiles
const DEFAULT_DESTINATION = path.join(process.cwd(), 'profiles');

/**
 * Ensures the destination directory exists
 */
async function ensureDestinationDir(destinationDir: string): Promise<void> {
    try {
        await fs.ensureDir(destinationDir);
    } catch (error) {
        console.error(`❌ Failed to create destination directory: ${destinationDir}`);
        throw error;
    }
}

/**
 * Handles errors consistently across commands
 */
function handleError(error: any, commandName: string): void {
    console.error(`❌ ${commandName} command failed:`, error instanceof Error ? error.message : String(error));
    process.exit(1);
}

// Configure the main program
program
    .name('chrome-profile-manager')
    .description('CLI tool for managing Chrome profiles for automation')
    .version('1.0.0');

// Clone command
program
    .command('clone')
    .description('Clone the default Chrome profile to a destination directory')
    .option('-d, --destination <path>', 'Destination directory for the cloned profile', DEFAULT_DESTINATION)
    .action(async (options) => {
        try {
            console.log('🚀 Starting profile clone operation...');
            console.log(`📁 Destination: ${options.destination}`);
            
            await ensureDestinationDir(options.destination);
            await cloneDefaultProfile(options.destination);
            
            console.log('✅ Profile cloned successfully!');
            console.log(`📂 Profile location: ${path.join(options.destination, 'AutomationProfile')}`);
            process.exit(0);
        } catch (error) {
            handleError(error, 'Clone');
        }
    });

// Refresh command
program
    .command('refresh')
    .description('Refresh the automation profile by removing the old one and cloning a fresh copy')
    .option('-d, --destination <path>', 'Destination directory containing the profile to refresh', DEFAULT_DESTINATION)
    .action(async (options) => {
        try {
            console.log('🔄 Starting profile refresh operation...');
            console.log(`📁 Destination: ${options.destination}`);
            
            const profilePath = path.join(options.destination, 'AutomationProfile');
            
            if (!(await fs.pathExists(profilePath))) {
                console.log('⚠️  No existing profile found. Creating a new one...');
                await ensureDestinationDir(options.destination);
                await cloneDefaultProfile(options.destination);
            } else {
                await refreshProfile(options.destination);
            }
            
            console.log('✅ Profile refreshed successfully!');
            console.log(`📂 Profile location: ${profilePath}`);
            process.exit(0);
        } catch (error) {
            handleError(error, 'Refresh');
        }
    });

// Cleanup command
program
    .command('cleanup')
    .description('Remove the automation profile and clean up associated files')
    .option('-d, --destination <path>', 'Destination directory containing the profile to clean up', DEFAULT_DESTINATION)
    .action(async (options) => {
        try {
            console.log('🧹 Starting profile cleanup operation...');
            console.log(`📁 Destination: ${options.destination}`);
            
            const profilePath = path.join(options.destination, 'AutomationProfile');
            
            if (!(await fs.pathExists(profilePath))) {
                console.log('ℹ️  No profile found to clean up.');
                process.exit(0);
            }
            
            await cleanupProfile(options.destination);
            
            console.log('✅ Profile cleaned up successfully!');
            process.exit(0);
        } catch (error) {
            handleError(error, 'Cleanup');
        }
    });

// Launch command
program
    .command('launch')
    .description('Launch Chrome with the automation profile using Puppeteer')
    .option('-w, --wait', 'Keep the CLI running until Chrome is closed', false)
    .action(async (options) => {
        try {
            console.log('🚀 Launching Chrome with automation profile...');
            
            const browser = await launchWithAutomationProfile();
            
            console.log('✅ Chrome launched successfully!');
            console.log('🌐 Browser is ready for automation.');
            
            if (options.wait) {
                console.log('⏳ Waiting for browser to close... (Press Ctrl+C to exit)');
                
                // Set up graceful shutdown
                const cleanup = async () => {
                    try {
                        await browser.close();
                        console.log('🔚 Browser closed.');
                        process.exit(0);
                    } catch (error) {
                        console.error('❌ Error closing browser:', error);
                        process.exit(1);
                    }
                };
                
                process.on('SIGINT', cleanup);
                process.on('SIGTERM', cleanup);
                
                // Wait for browser to disconnect naturally
                browser.on('disconnected', () => {
                    console.log('🔚 Browser disconnected.');
                    process.exit(0);
                });
                
            } else {
                console.log('ℹ️  Browser launched in detached mode. Use browser.close() to close it programmatically.');
                // Don't close the browser automatically in non-wait mode
                process.exit(0);
            }
            
        } catch (error) {
            handleError(error, 'Launch');
        }
    });

// Handle unknown commands
program.on('command:*', () => {
    console.error('❌ Invalid command: %s\nSee --help for a list of available commands.', program.args.join(' '));
    process.exit(1);
});

// Show help when no command is provided
if (!process.argv.slice(2).length) {
    program.outputHelp();
    process.exit(0);
}

// Parse command line arguments
program.parse(process.argv);
