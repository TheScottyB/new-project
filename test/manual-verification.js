#!/usr/bin/env node

/**
 * Manual Verification Script for Chrome Profile Manager
 * 
 * This script helps you manually verify the Chrome Profile Manager functionality
 * on macOS with Chrome running and not running.
 * 
 * Run this script to perform interactive tests:
 * node test/manual-verification.js
 */

const path = require('path');
const fs = require('fs-extra');
const { execSync, spawn } = require('child_process');
const { detectChromeProcesses } = require('../dist/profileManager');

const testDir = path.join(__dirname, 'manual-test-profiles');
const cliPath = path.join(__dirname, '..', 'dist', 'cli.js');

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function checkChrome() {
    const isRunning = detectChromeProcesses();
    console.log(`🔍 Chrome processes detected: ${isRunning ? '✅ YES' : '❌ NO'}`);
    return isRunning;
}

async function runCliCommand(command, args = []) {
    return new Promise((resolve, reject) => {
        console.log(`\n🚀 Running: chrome-profile ${command} ${args.join(' ')}`);
        
        const child = spawn('node', [cliPath, command, ...args], {
            stdio: 'inherit'
        });
        
        child.on('close', (code) => {
            if (code === 0) {
                console.log(`✅ Command completed successfully\n`);
                resolve(code);
            } else {
                console.log(`❌ Command failed with code ${code}\n`);
                reject(new Error(`Command failed with code ${code}`));
            }
        });
        
        child.on('error', (error) => {
            console.log(`❌ Command error: ${error.message}\n`);
            reject(error);
        });
    });
}

async function cleanup() {
    console.log('🧹 Cleaning up test profiles...');
    if (await fs.pathExists(testDir)) {
        await fs.remove(testDir);
    }
    console.log('✅ Cleanup complete\n');
}

async function manualVerification() {
    console.log('🚀 Chrome Profile Manager - Manual Verification\n');
    console.log('This script will help you verify the functionality manually.\n');
    
    try {
        // Cleanup first
        await cleanup();
        
        console.log('='.repeat(60));
        console.log('📋 TEST 1: Functionality with Chrome NOT running');
        console.log('='.repeat(60));
        
        console.log('\n📌 Step 1: Close Chrome if it\'s running');
        console.log('Please close all Chrome windows and processes, then press Enter...');
        
        // Wait for user input
        process.stdin.setRawMode(true);
        process.stdin.resume();
        await new Promise(resolve => {
            process.stdin.once('data', () => {
                process.stdin.setRawMode(false);
                process.stdin.pause();
                resolve();
            });
        });
        
        console.log('\n📌 Step 2: Verify Chrome is not running');
        const chromeNotRunning = !checkChrome();
        if (!chromeNotRunning) {
            console.log('⚠️  Chrome still appears to be running. Please close it completely.');
            return;
        }
        
        console.log('\n📌 Step 3: Test cloning profile (Chrome not running)');
        await runCliCommand('clone', ['-d', testDir]);
        
        console.log('📌 Step 4: Verify profile was created');
        const profileExists = await fs.pathExists(path.join(testDir, 'AutomationProfile'));
        console.log(`Profile exists: ${profileExists ? '✅ YES' : '❌ NO'}`);
        
        console.log('\n📌 Step 5: Test refresh profile');
        await runCliCommand('refresh', ['-d', testDir]);
        
        console.log('\n📌 Step 6: Test cleanup profile');
        await runCliCommand('cleanup', ['-d', testDir]);
        
        console.log('\n📌 Step 7: Test launching Chrome');
        console.log('This will launch Chrome with the automation profile...');
        try {
            await runCliCommand('launch');
            console.log('✅ Chrome launched successfully');
        } catch (error) {
            console.log('⚠️  Launch test may require manual verification');
        }
        
        console.log('\n' + '='.repeat(60));
        console.log('📋 TEST 2: Functionality with Chrome RUNNING');
        console.log('='.repeat(60));
        
        console.log('\n📌 Step 1: Start Chrome');
        console.log('Please open Chrome (any window), then press Enter...');
        
        // Wait for user input
        process.stdin.setRawMode(true);
        process.stdin.resume();
        await new Promise(resolve => {
            process.stdin.once('data', () => {
                process.stdin.setRawMode(false);
                process.stdin.pause();
                resolve();
            });
        });
        
        console.log('\n📌 Step 2: Verify Chrome is running');
        const chromeRunning = checkChrome();
        if (!chromeRunning) {
            console.log('⚠️  Chrome doesn\'t appear to be running. Please start it.');
            return;
        }
        
        console.log('\n📌 Step 3: Test cloning profile (Chrome running)');
        console.log('This should prompt you to handle Chrome processes...');
        await runCliCommand('clone', ['-d', testDir]);
        
        console.log('\n📌 Step 4: Test refresh profile (Chrome running)');
        await runCliCommand('refresh', ['-d', testDir]);
        
        console.log('\n📌 Step 5: Final cleanup');
        await runCliCommand('cleanup', ['-d', testDir]);
        
        console.log('\n' + '='.repeat(60));
        console.log('✅ Manual verification completed successfully!');
        console.log('='.repeat(60));
        
    } catch (error) {
        console.error('❌ Manual verification failed:', error.message);
        process.exit(1);
    } finally {
        await cleanup();
    }
}

if (require.main === module) {
    manualVerification().catch(console.error);
}

module.exports = { manualVerification };
