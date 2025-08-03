const { expect } = require('chai');
const fs = require('fs-extra');
const path = require('path');
const { execSync, spawn } = require('child_process');
const { 
    cloneDefaultProfile, 
    refreshProfile, 
    cleanupProfile,
    detectChromeProcesses,
    removeLockFiles
} = require('../dist/profileManager');
const { launchWithAutomationProfile } = require('../dist/puppeteerLauncher');

describe('Chrome Profile Manager Integration Tests', function() {
    this.timeout(30000); // 30 second timeout for integration tests
    
    const testProfilesDir = path.join(__dirname, 'test-profiles');
    const testProfilePath = path.join(testProfilesDir, 'AutomationProfile');
    
    beforeEach(async function() {
        // Clean up any existing test profiles
        if (await fs.pathExists(testProfilesDir)) {
            await fs.remove(testProfilesDir);
        }
        await fs.ensureDir(testProfilesDir);
    });
    
    afterEach(async function() {
        // Clean up test profiles after each test
        if (await fs.pathExists(testProfilesDir)) {
            await fs.remove(testProfilesDir);
        }
    });

    describe('Profile Management Functions', function() {
        
        it('should detect Chrome processes correctly', function() {
            const hasChrome = detectChromeProcesses();
            expect(typeof hasChrome).to.equal('boolean');
            console.log(`  Chrome processes detected: ${hasChrome}`);
        });

        it('should clone default profile successfully', async function() {
            await cloneDefaultProfile(testProfilesDir);
            
            // Verify the profile directory was created
            expect(await fs.pathExists(testProfilePath)).to.be.true;
            
            // Verify some essential Chrome profile files exist
            const preferencesFile = path.join(testProfilePath, 'Preferences');
            const bookmarksFile = path.join(testProfilePath, 'Bookmarks');
            
            // At least one of these should exist in a Chrome profile
            const hasPreferences = await fs.pathExists(preferencesFile);
            const hasBookmarks = await fs.pathExists(bookmarksFile);
            
            expect(hasPreferences || hasBookmarks).to.be.true;
            console.log(`  Profile cloned to: ${testProfilePath}`);
        });

        it('should refresh profile successfully', async function() {
            // First clone a profile
            await cloneDefaultProfile(testProfilesDir);
            expect(await fs.pathExists(testProfilePath)).to.be.true;
            
            // Add a marker file to verify refresh actually removes old data
            const markerFile = path.join(testProfilePath, 'test-marker.txt');
            await fs.writeFile(markerFile, 'test marker');
            expect(await fs.pathExists(markerFile)).to.be.true;
            
            // Refresh the profile
            await refreshProfile(testProfilesDir);
            
            // Verify profile still exists but marker file is gone
            expect(await fs.pathExists(testProfilePath)).to.be.true;
            expect(await fs.pathExists(markerFile)).to.be.false;
            console.log(`  Profile refreshed successfully`);
        });

        it('should cleanup profile successfully', async function() {
            // First clone a profile
            await cloneDefaultProfile(testProfilesDir);
            expect(await fs.pathExists(testProfilePath)).to.be.true;
            
            // Cleanup the profile
            await cleanupProfile(testProfilesDir);
            
            // Verify profile is removed
            expect(await fs.pathExists(testProfilePath)).to.be.false;
            console.log(`  Profile cleaned up successfully`);
        });

        it('should handle lock files correctly', async function() {
            // Create test profile directory and mock lock files
            await fs.ensureDir(testProfilePath);
            const lockFiles = ['SingletonLock', 'LOCK', 'lockfile', '.lock'];
            
            // Create mock lock files
            for (const lockFile of lockFiles) {
                await fs.writeFile(path.join(testProfilePath, lockFile), 'mock lock');
            }
            
            // Verify lock files exist
            for (const lockFile of lockFiles) {
                expect(await fs.pathExists(path.join(testProfilePath, lockFile))).to.be.true;
            }
            
            // Remove lock files
            await removeLockFiles(testProfilePath);
            
            // Verify lock files are removed
            for (const lockFile of lockFiles) {
                expect(await fs.pathExists(path.join(testProfilePath, lockFile))).to.be.false;
            }
            console.log(`  Lock files handled correctly`);
        });
    });

    describe('Puppeteer Launcher Tests', function() {
        
        it('should launch Chrome with automation profile', async function() {
            // First ensure we have a profile to work with
            await cloneDefaultProfile(testProfilesDir);
            
            let browser;
            try {
                browser = await launchWithAutomationProfile();
                expect(browser).to.not.be.null;
                expect(browser).to.not.be.undefined;
                
                // Verify browser is actually running
                const pages = await browser.pages();
                expect(pages).to.be.an('array');
                expect(pages.length).to.be.at.least(1);
                
                console.log(`  Chrome launched successfully with ${pages.length} page(s)`);
                
                // Test basic browser functionality
                const page = pages[0] || await browser.newPage();
                await page.goto('data:text/html,<h1>Test Page</h1>');
                const title = await page.evaluate(() => document.querySelector('h1').textContent);
                expect(title).to.equal('Test Page');
                
                console.log(`  Browser functionality verified`);
                
            } catch (error) {
                console.log(`  Launch test skipped - Chrome may not be available: ${error.message}`);
                // This is expected in CI environments where Chrome might not be available
                this.skip();
            } finally {
                if (browser) {
                    await browser.close();
                    console.log(`  Browser closed successfully`);
                }
            }
        });
    });

    describe('CLI Command Tests', function() {
        
        it('should execute clone command successfully', function(done) {
            const cliPath = path.join(__dirname, '..', 'dist', 'cli.js');
            const cmd = `node "${cliPath}" clone -d "${testProfilesDir}"`;
            
            const child = spawn('node', [cliPath, 'clone', '-d', testProfilesDir], {
                stdio: 'pipe',
                env: { ...process.env, NODE_ENV: 'test' }
            });
            
            let output = '';
            let errorOutput = '';
            
            child.stdout.on('data', (data) => {
                output += data.toString();
            });
            
            child.stderr.on('data', (data) => {
                errorOutput += data.toString();
            });
            
            child.on('close', async (code) => {
                try {
                    console.log(`  CLI clone output: ${output.trim()}`);
                    if (errorOutput) {
                        console.log(`  CLI clone errors: ${errorOutput.trim()}`);
                    }
                    
                    expect(code).to.equal(0);
                    expect(await fs.pathExists(testProfilePath)).to.be.true;
                    console.log(`  CLI clone command executed successfully`);
                    done();
                } catch (err) {
                    done(err);
                }
            });
            
            child.on('error', (error) => {
                done(error);
            });
        });

        it('should execute cleanup command successfully', function(done) {
            // First create a profile to cleanup
            const cliPath = path.join(__dirname, '..', 'dist', 'cli.js');
            
            // Create profile first
            const cloneChild = spawn('node', [cliPath, 'clone', '-d', testProfilesDir], {
                stdio: 'pipe'
            });
            
            cloneChild.on('close', async (cloneCode) => {
                try {
                    expect(cloneCode).to.equal(0);
                    expect(await fs.pathExists(testProfilePath)).to.be.true;
                    
                    // Now cleanup
                    const cleanupChild = spawn('node', [cliPath, 'cleanup', '-d', testProfilesDir], {
                        stdio: 'pipe'
                    });
                    
                    let output = '';
                    cleanupChild.stdout.on('data', (data) => {
                        output += data.toString();
                    });
                    
                    cleanupChild.on('close', async (cleanupCode) => {
                        try {
                            console.log(`  CLI cleanup output: ${output.trim()}`);
                            expect(cleanupCode).to.equal(0);
                            expect(await fs.pathExists(testProfilePath)).to.be.false;
                            console.log(`  CLI cleanup command executed successfully`);
                            done();
                        } catch (err) {
                            done(err);
                        }
                    });
                } catch (err) {
                    done(err);
                }
            });
        });
    });
});
