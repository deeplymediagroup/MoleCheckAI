// Storage Service - S3-compatible image storage
// This is a STUB implementation. Replace with actual AWS S3, Supabase Storage, or similar in production.

import { IStorageService } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import * as fs from 'fs';
import * as path from 'path';

export class StorageService implements IStorageService {
  private uploadsDir: string;

  constructor() {
    // For development: store files locally
    // In production: use S3 SDK (aws-sdk, @supabase/storage-js, etc.)
    this.uploadsDir = path.join(process.cwd(), 'uploads');

    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  /**
   * Upload an image file
   * @param file - Multer file object
   * @param folder - Subfolder within bucket (e.g., 'lesion-photos')
   * @returns Public URL of uploaded image
   *
   * PRODUCTION TODO:
   * - Implement actual S3 upload using AWS SDK
   * - Add image optimization/resizing
   * - Generate thumbnails
   * - Implement proper access control
   */
  async uploadImage(file: Express.Multer.File, folder: string): Promise<string> {
    const fileExt = path.extname(file.originalname);
    const fileName = `${uuidv4()}${fileExt}`;
    const folderPath = path.join(this.uploadsDir, folder);

    // Create folder if it doesn't exist
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    const filePath = path.join(folderPath, fileName);

    // Write file to disk (stub - replace with S3 upload)
    await fs.promises.writeFile(filePath, file.buffer);

    // Return mock URL (in production, return actual S3 URL)
    const publicUrl = `${config.storage.publicUrl || 'http://localhost:3000/uploads'}/${folder}/${fileName}`;

    console.log(`[STORAGE STUB] Uploaded file to: ${filePath}`);
    console.log(`[STORAGE STUB] Public URL: ${publicUrl}`);

    /*
    PRODUCTION IMPLEMENTATION EXAMPLE (AWS S3):

    import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

    const s3Client = new S3Client({
      region: config.storage.region,
      credentials: {
        accessKeyId: config.storage.accessKey,
        secretAccessKey: config.storage.secretKey,
      },
    });

    const command = new PutObjectCommand({
      Bucket: config.storage.bucket,
      Key: `${folder}/${fileName}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read',
    });

    await s3Client.send(command);
    return `${config.storage.publicUrl}/${folder}/${fileName}`;
    */

    return publicUrl;
  }

  /**
   * Delete an image by URL
   * @param url - Full URL of the image to delete
   *
   * PRODUCTION TODO:
   * - Implement actual S3 deletion
   * - Handle errors gracefully
   */
  async deleteImage(url: string): Promise<void> {
    console.log(`[STORAGE STUB] Delete image: ${url}`);
    // Stub - in production, parse URL and delete from S3

    /*
    PRODUCTION IMPLEMENTATION EXAMPLE (AWS S3):

    import { DeleteObjectCommand } from '@aws-sdk/client-s3';

    const key = url.replace(config.storage.publicUrl + '/', '');
    const command = new DeleteObjectCommand({
      Bucket: config.storage.bucket,
      Key: key,
    });

    await s3Client.send(command);
    */
  }

  /**
   * Generate a signed URL for temporary access
   * @param url - Public URL
   * @param expiresIn - Expiration time in seconds
   * @returns Signed URL
   */
  async getSignedUrl(url: string, expiresIn: number = 3600): Promise<string> {
    // Stub - in production, generate actual S3 signed URL
    console.log(`[STORAGE STUB] Get signed URL for: ${url}, expires in ${expiresIn}s`);
    return url;

    /*
    PRODUCTION IMPLEMENTATION EXAMPLE (AWS S3):

    import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
    import { GetObjectCommand } from '@aws-sdk/client-s3';

    const key = url.replace(config.storage.publicUrl + '/', '');
    const command = new GetObjectCommand({
      Bucket: config.storage.bucket,
      Key: key,
    });

    return await getSignedUrl(s3Client, command, { expiresIn });
    */
  }
}

export const storageService = new StorageService();
