import puppeteer from 'puppeteer';

async function testLaunch() {
  console.log('Testing Puppeteer launch...');
  try {
    const browser = await puppeteer.launch({
      headless: 'new',
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    });
    console.log('Browser launched successfully!');
    const page = await browser.newPage();
    await page.setContent('<h1>Hello World</h1>');
    const pdf = await page.pdf({ format: 'A4' });
    console.log(`PDF generated: ${pdf.length} bytes`);
    await browser.close();
  } catch (error) {
    console.error('Failed to launch browser:', error);
  }
}

testLaunch();
