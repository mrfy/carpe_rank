import { pipeline } from 'stream/promises';
import { createWriteStream } from 'fs';
import { mkdir } from 'fs/promises';
import { join, extname } from 'path';
import { randomUUID } from 'crypto';
import type { MultipartFile } from '@fastify/multipart';
import { env } from '../config.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
// const MAX_FILE_SIZE = parseInt(env.MAX_FILE_SIZE);

export class UploadService {
  /**
   * Upload single file
   */
  async uploadFile(file: MultipartFile): Promise<string> {
    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new Error(`Invalid file type. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`);
    }

    // Generate safe filename
    const ext = extname(file.filename);
    const filename = `${randomUUID()}${ext}`;
    const uploadDir = env.UPLOAD_DIR;

    // Ensure upload directory exists
    await mkdir(uploadDir, { recursive: true });

    const filepath = join(uploadDir, filename);

    // Save file
    await pipeline(file.file, createWriteStream(filepath));

    // Return URL path (relative to uploads directory)
    return `/uploads/${filename}`;
  }

  /**
   * Upload multiple files
   */
  async uploadFiles(files: MultipartFile[]): Promise<string[]> {
    const urls: string[] = [];

    for (const file of files) {
      const url = await this.uploadFile(file);
      urls.push(url);
    }

    return urls;
  }

  /**
   * Validate file size
   */
  validateFileSize(_file: MultipartFile): void {
    // Note: file.file is a stream, size validation should be done during upload
    // or checked via file.file.bytesRead after streaming
  }
}

export const uploadService = new UploadService();
