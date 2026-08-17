import { NextRequest, NextResponse } from 'next/server';
import storage from '@/lib/storage/storage';

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';

    // 1. Handle multipart/form-data
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
      }

      // Check size limit: 10MB
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json({ success: false, error: 'File size exceeds 10MB limit' }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const stored = await storage.saveFile(buffer, file.name || 'image.jpg', file.type || 'image/jpeg');

      return NextResponse.json({
        success: true,
        file: stored,
      });
    }

    // 2. Handle JSON base64 upload (from camera canvas or mobile capture)
    if (contentType.includes('application/json')) {
      const body = await req.json();
      const { dataUrl, filename } = body;

      if (!dataUrl || typeof dataUrl !== 'string') {
        return NextResponse.json({ success: false, error: 'Invalid dataUrl' }, { status: 400 });
      }

      const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return NextResponse.json({ success: false, error: 'Invalid base64 image data' }, { status: 400 });
      }

      const mimeType = matches[1];
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, 'base64');

      if (buffer.length > 10 * 1024 * 1024) {
        return NextResponse.json({ success: false, error: 'Image exceeds 10MB limit' }, { status: 400 });
      }

      const stored = await storage.saveFile(buffer, filename || 'camera_capture.jpg', mimeType);

      return NextResponse.json({
        success: true,
        file: stored,
      });
    }

    return NextResponse.json({ success: false, error: 'Unsupported Content-Type' }, { status: 400 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: 'Image upload failed' }, { status: 500 });
  }
}
