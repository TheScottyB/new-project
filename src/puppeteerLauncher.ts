import puppeteer from 'puppeteer';

export async function launchWithAutomationProfile() {
  try {
    return await puppeteer.launch({
      headless: false,
      userDataDir: '/Users/scottybe/Library/Application Support/Google/Chrome',
      args: ['--profile-directory=AutomationProfile']
    });
  } catch (error) {
    console.error('Failed to launch Puppeteer with automation profile:', error);
    throw new Error(`Puppeteer launch failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
