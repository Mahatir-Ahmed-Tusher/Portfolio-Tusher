const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER CONSOLE ERROR:', msg.text());
    }
  });

  page.on('pageerror', error => {
    console.log('BROWSER PAGE ERROR:', error.message);
  });

  try {
    await page.goto('http://localhost:4321', { waitUntil: 'networkidle0' });
    console.log('Page loaded successfully.');
    
    // Check if the body is empty or has a specific background implying it crashed
    const html = await page.content();
    if (html.includes('id="root"') && !html.includes('id="mobile-layout"')) { // Assuming there is some id
        console.log('Root exists but content might be missing.');
    }
  } catch (err) {
    console.error('Failed to load page:', err);
  }
  
  await browser.close();
})();
