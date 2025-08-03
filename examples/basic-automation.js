#!/usr/bin/env node

/**
 * Basic automation example using Chrome Profile Manager
 * This example shows how to use the API functions directly
 */

const { cloneDefaultProfile, launchWithAutomationProfile, cleanupProfile } = require('../dist/index.js');

async function runBasicAutomation() {
  const profilePath = './example-profiles';
  
  try {
    console.log('🚀 Starting automation example...');
    
    // Step 1: Clone Chrome profile for automation
    console.log('📋 Cloning Chrome profile...');
    await cloneDefaultProfile(profilePath);
    console.log('✅ Profile cloned successfully');
    
    // Step 2: Launch Chrome with automation profile
    console.log('🌐 Launching Chrome...');
    const browser = await launchWithAutomationProfile();
    const page = await browser.newPage();
    
    // Step 3: Perform automation tasks
    console.log('🔍 Navigating to example.com...');
    await page.goto('https://example.com');
    
    console.log('📸 Taking screenshot...');
    await page.screenshot({ path: 'examples/example-screenshot.png' });
    
    console.log('📝 Getting page title...');
    const title = await page.title();
    console.log(`Page title: ${title}`);
    
    // Step 4: Close browser
    console.log('🔚 Closing browser...');
    await browser.close();
    
    console.log('✨ Automation completed successfully!');
    
    // Optional: Cleanup profile (comment out to keep profile for reuse)
    // console.log('🧹 Cleaning up profile...');
    // await cleanupProfile(profilePath);
    
  } catch (error) {
    console.error('❌ Automation failed:', error.message);
    
    // Cleanup on error
    try {
      await cleanupProfile(profilePath);
      console.log('🧹 Cleaned up profile after error');
    } catch (cleanupError) {
      console.error('Failed to cleanup:', cleanupError.message);
    }
    
    process.exit(1);
  }
}

// Run the automation if this file is executed directly
if (require.main === module) {
  runBasicAutomation();
}

module.exports = { runBasicAutomation };
