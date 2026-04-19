// iDrive e2 S3-Compatible Storage Implementation
// Requires iDrive e2 credentials: IDRIVE_E2_ENDPOINT, IDRIVE_E2_ACCESS_KEY_ID, IDRIVE_E2_SECRET_ACCESS_KEY, IDRIVE_E2_BUCKET

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (s3Client) return s3Client;

  const endpoint = process.env.IDRIVE_E2_ENDPOINT;
  const accessKeyId = process.env.IDRIVE_E2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.IDRIVE_E2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "iDrive e2 credentials missing: set IDRIVE_E2_ENDPOINT, IDRIVE_E2_ACCESS_KEY_ID, and IDRIVE_E2_SECRET_ACCESS_KEY"
    );
  }

  s3Client = new S3Client({
    region: "us-east-1", // iDrive e2 uses us-east-1
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    forcePathStyle: true, // Required for iDrive e2 S3-compatible API
  });

  return s3Client;
}

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

function appendHashSuffix(relKey: string): string {
  const hash = randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

/**
 * Upload file to iDrive e2 S3-compatible storage
 * @param relKey - Relative key/path in the bucket (e.g., "gallery/photo.jpg")
 * @param data - File data (Buffer, Uint8Array, or string)
 * @param contentType - MIME type of the file
 * @returns Object with key and public URL
 */
export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const bucket = process.env.IDRIVE_E2_BUCKET;
  if (!bucket) {
    throw new Error("IDRIVE_E2_BUCKET environment variable is not set");
  }

  const client = getS3Client();
  const key = appendHashSuffix(normalizeKey(relKey));

  // Convert data to Buffer
  let buffer: Buffer;
  if (typeof data === "string") {
    buffer = Buffer.from(data, "utf-8");
  } else if (data instanceof Uint8Array) {
    buffer = Buffer.from(data);
  } else {
    buffer = data;
  }

  // Upload to iDrive e2
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  });

  try {
    await client.send(command);
    // Construct iDrive e2 URL
    const endpoint = process.env.IDRIVE_E2_ENDPOINT || "https://s3.idriveone.com";
    const idriveUrl = `${endpoint}/${bucket}/${key}`;
    return { key, url: idriveUrl };
  } catch (error) {
    throw new Error(`Storage upload to iDrive e2 failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Get file URL from iDrive e2
 * @param relKey - Relative key/path in the bucket
 * @returns Object with key and public URL
 */
export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const bucket = process.env.IDRIVE_E2_BUCKET;
  if (!bucket) {
    throw new Error("IDRIVE_E2_BUCKET environment variable is not set");
  }

  const key = normalizeKey(relKey);
  const endpoint = process.env.IDRIVE_E2_ENDPOINT || "https://s3.idriveone.com";
  const idriveUrl = `${endpoint}/${bucket}/${key}`;
  return { key, url: idriveUrl };
}

/**
 * Get signed URL for iDrive e2 (for temporary access)
 * @param relKey - Relative key/path in the bucket
 * @param expiresIn - Expiration time in seconds
 * @returns Signed URL
 */
export async function storageGetSignedUrl(relKey: string, expiresIn = 3600): Promise<string> {
  const bucket = process.env.IDRIVE_E2_BUCKET;
  if (!bucket) {
    throw new Error("IDRIVE_E2_BUCKET environment variable is not set");
  }

  const client = getS3Client();
  const key = normalizeKey(relKey);

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  try {
    const url = await getSignedUrl(client, command as any, { expiresIn });
    return url;
  } catch (error) {
    throw new Error(`Storage signed URL failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
