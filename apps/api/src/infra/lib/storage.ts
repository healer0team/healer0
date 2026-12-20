import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

export const storageClient = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

function isR2Configured(): boolean {
  const accountId = process.env.R2_ACCOUNT_ID;
  const bucket = process.env.R2_BUCKET_NAME;
  const accessKey = process.env.R2_ACCESS_KEY_ID;
  const secretKey = process.env.R2_SECRET_ACCESS_KEY;
  return Boolean(
    accountId &&
      accountId !== 'your-cloudflare-account-id' &&
      bucket &&
      accessKey &&
      accessKey !== 'your-r2-access-key-id' &&
      secretKey &&
      secretKey !== 'your-r2-secret-access-key',
  );
}

/**
 * Uploads a verification document to Cloudflare R2 when configured,
 * or encodes it as a base64 data URL for local/serverless environments without R2.
 */
export async function uploadVerificationDocument(
  key: string,
  file: File,
): Promise<{ fileName: string; fileType: string; fileUrl: string }> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`File "${file.name}" exceeds the 5 MB size limit.`);
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const contentType = file.type || 'application/octet-stream';

  if (isR2Configured()) {
    try {
      await storageClient.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME!,
          Key: key,
          Body: buffer,
          ContentType: contentType,
        }),
      );
      const basePublicUrl = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').replace(/\/$/, '');
      if (basePublicUrl) {
        return {
          fileName: file.name,
          fileType: contentType,
          fileUrl: `${basePublicUrl}/${key}`,
        };
      }
    } catch {
      // Fall back to base64 data URL if R2 upload fails in dev
    }
  }

  const base64 = buffer.toString('base64');
  return {
    fileName: file.name,
    fileType: contentType,
    fileUrl: `data:${contentType};base64,${base64}`,
  };
}
