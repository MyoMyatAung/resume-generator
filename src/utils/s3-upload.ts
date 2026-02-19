import {
  S3Client,
  PutObjectCommand,
  PutObjectCommandInput,
} from '@aws-sdk/client-s3';
import { config } from '../config';

const s3Client = new S3Client({
  region: config.aws.region,
  credentials: {
    accessKeyId: config.aws.accessKeyId,
    secretAccessKey: config.aws.secretAccessKey,
  },
});

export interface UploadResult {
  key: string;
  url: string;
}

/**
 * Upload a PDF buffer to S3
 */
export async function uploadPDFToS3(
  userId: string,
  resumeId: string,
  pdfBuffer: Buffer
): Promise<UploadResult> {
  const key = `resumes/generated/${userId}/${resumeId}.pdf`;

  const uploadParams: PutObjectCommandInput = {
    Bucket: config.aws.s3BucketName,
    Key: key,
    Body: pdfBuffer,
    ContentType: 'application/pdf',
    ContentDisposition: 'attachment',
  };

  await s3Client.send(new PutObjectCommand(uploadParams));

  // Construct the S3 URL
  const url = `https://${config.aws.s3BucketName}.s3.${config.aws.region}.amazonaws.com/${key}`;

  console.log(`[S3] Uploaded PDF to: ${key}`);

  return { key, url };
}
