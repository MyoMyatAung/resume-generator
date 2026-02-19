import puppeteer, { Browser, PDFOptions } from 'puppeteer';
import { config } from './config';
import { ResumeData } from './types/resume-data';
import { getTemplate } from './templates';

let browserInstance: Browser | null = null;

/**
 * Get or create browser instance (reuse for performance)
 */
async function getBrowser(): Promise<Browser> {
  if (!browserInstance) {
    browserInstance = await puppeteer.launch({
      headless: 'new', // Use new headless mode to avoid deprecation and socket issues
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-software-rasterizer',
        '--disable-extensions',
        '--single-process', // Helps avoid socket hang up issues on some systems
      ],
      executablePath: config.puppeteer.executablePath || undefined,
    });
  }
  return browserInstance;
}

/**
 * Close browser instance (for cleanup)
 */
export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
}

/**
 * Generate PDF from resume data
 */
export async function generatePDF(
  data: ResumeData,
  templateId: string
): Promise<Buffer> {
  console.log(`[PDF Generator] Generating PDF with template: ${templateId}`);

  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    // Get HTML template
    const template = getTemplate(templateId);
    const html = template(data);

    // Set content
    await page.setContent(html, {
      waitUntil: 'networkidle0',
    });

    // PDF options
    const pdfOptions: PDFOptions = {
      format: 'A4',
      printBackground: true,
      margin: {
        top: '0',
        right: '0',
        bottom: '0',
        left: '0',
      },
      displayHeaderFooter: false,
    };

    // Generate PDF buffer
    const pdfBuffer = await page.pdf(pdfOptions);

    console.log(`[PDF Generator] PDF generated successfully (${pdfBuffer.length} bytes)`);

    return Buffer.from(pdfBuffer);
  } finally {
    await page.close();
  }
}
