import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface StoredFileInfo {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export interface StorageProvider {
  saveFile(buffer: Buffer, originalName: string, mimeType: string): Promise<StoredFileInfo>;
  deleteFile(filename: string): Promise<boolean>;
}

/**
 * Local Disk Storage implementation storing files in public/uploads/
 */
class LocalDiskStorage implements StorageProvider {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveFile(buffer: Buffer, originalName: string, mimeType: string): Promise<StoredFileInfo> {
    // Validate mime type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/gif'];
    const effectiveMime = allowedMimeTypes.includes(mimeType.toLowerCase()) ? mimeType.toLowerCase() : 'image/jpeg';

    const ext = path.extname(originalName) || (effectiveMime === 'image/png' ? '.png' : '.jpg');
    const safeExt = ext.startsWith('.') ? ext : `.${ext}`;
    const uniqueId = crypto.randomBytes(12).toString('hex');
    const filename = `civic_${Date.now()}_${uniqueId}${safeExt}`;
    const filePath = path.join(this.uploadDir, filename);

    await fs.promises.writeFile(filePath, buffer);

    return {
      url: `/uploads/${filename}`,
      filename,
      size: buffer.length,
      mimeType: effectiveMime,
    };
  }

  async deleteFile(filename: string): Promise<boolean> {
    try {
      const filePath = path.join(this.uploadDir, filename);
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
}

export const storage = new LocalDiskStorage();
export default storage;
