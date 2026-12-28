import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { PutObjectCommand, S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env';

const s3Client =
  env.STORAGE_DRIVER === 's3' && env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
    ? new S3Client({
        region: env.AWS_REGION,
        credentials: {
          accessKeyId: env.AWS_ACCESS_KEY_ID,
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        },
      })
    : null;

export interface StoredFile {
  storageKey: string;
  storageDriver: 'local' | 's3';
  fileUrl: string;
}

export async function storeFile(
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string,
  folder = 'documents'
): Promise<StoredFile> {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `${folder}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`;

  if (env.STORAGE_DRIVER === 's3' && s3Client && env.AWS_S3_BUCKET) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
      })
    );
    const url = await getSignedUrl(
      s3Client,
      new GetObjectCommand({ Bucket: env.AWS_S3_BUCKET, Key: key }),
      { expiresIn: 3600 }
    );
    return { storageKey: key, storageDriver: 's3', fileUrl: url };
  }

  const targetDir = path.resolve(env.UPLOAD_DIR, folder);
  fs.mkdirSync(targetDir, { recursive: true });
  const targetPath = path.resolve(env.UPLOAD_DIR, key);
  fs.writeFileSync(targetPath, fileBuffer);
  return {
    storageKey: key,
    storageDriver: 'local',
    fileUrl: `/uploads/${key}`,
  };
}
