import axios from 'axios';
import { config } from '../config';
import { PDFWebhookPayload } from '../types/resume-data';

/**
 * Sends a webhook notification to the backend API
 * for PDF generation status updates
 */
export async function sendPDFWebhook(payload: PDFWebhookPayload): Promise<void> {
  const url = `${config.webhook.baseUrl}/api/webhooks/pdf`;

  try {
    await axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
    console.log(`[Webhook] Successfully notified backend for PDF job ${payload.jobId}`);
  } catch (error) {
    console.error(`[Webhook] Failed to notify backend for PDF job ${payload.jobId}:`, error);
    // Don't throw - webhook failure shouldn't crash the worker
  }
}
