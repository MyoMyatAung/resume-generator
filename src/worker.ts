import { Worker, Job } from 'bullmq';
import { config } from './config';
import { generatePDF, closeBrowser } from './pdf-generator';
import { uploadPDFToS3 } from './utils/s3-upload';
import { sendPDFWebhook } from './utils/webhook';
import { PDFGenerationJobData } from './types/resume-data';
import IORedis from 'ioredis';

console.log('🚀 Starting Resume PDF Generator Worker...');
console.log(`📡 Connecting to Redis at ${config.redis.host}:${config.redis.port}`);
console.log(`📋 Listening on queue: ${config.queue.name}`);

const connection = config.redis.url
  ? new IORedis(config.redis.url, { maxRetriesPerRequest: null })
  : new IORedis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
    username: config.redis.username,
    tls: config.redis.tls ? {} : undefined,
    maxRetriesPerRequest: null,
  });

const worker = new Worker<PDFGenerationJobData>(
  config.queue.name,
  async (job: Job<PDFGenerationJobData>) => {
    const { jobId, resumeId, userId, templateId, data } = job.data;

    console.log(`\n📥 Received PDF generation job: ${job.id}`);
    console.log(`   Resume ID: ${resumeId}`);
    console.log(`   Template: ${templateId}`);

    try {
      // Notify backend that PDF generation has started
      await sendPDFWebhook({
        jobId,
        resumeId,
        userId,
        status: 'generating',
      });

      // Generate PDF
      console.log(`🎨 Generating PDF...`);
      const pdfBuffer = await generatePDF(data, templateId);
      console.log(`✅ PDF generated (${pdfBuffer.length} bytes)`);

      // Upload to S3
      console.log(`☁️ Uploading to S3...`);
      const { key, url } = await uploadPDFToS3(userId, resumeId, pdfBuffer);
      console.log(`✅ Uploaded to S3: ${key}`);

      // Notify backend of success
      await sendPDFWebhook({
        jobId,
        resumeId,
        userId,
        status: 'success',
        pdfUrl: url,
        pdfKey: key,
      });

      console.log(`🎉 PDF generation complete for resume ${resumeId}`);

      return { url, key };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`❌ PDF generation failed for resume ${resumeId}:`, error);

      // Notify backend of failure
      await sendPDFWebhook({
        jobId,
        resumeId,
        userId,
        status: 'failed',
        error: errorMessage,
      });

      throw error;
    }
  },
  {
    connection,
    concurrency: 2, // Process 2 PDFs at a time
  }
);

worker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`💥 Job ${job?.id} failed with error:`, err.message);
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

// Graceful shutdown
async function shutdown() {
  console.log('\n🛑 Shutting down worker...');
  await worker.close();
  await closeBrowser();
  await connection.quit();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
