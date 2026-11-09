import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export function detectImageType(buffer) {
  if (!buffer || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // WEBP: 'RIFF' .... 'WEBP'
  const isRiff =
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46;
  const isWebp =
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50;

  if (isRiff && isWebp) {
    return { ext: 'webp', mime: 'image/webp' };
  }

  return null;
}

export async function uploadPhoto(buffer) {
  const MAX_SIZE = 4 * 1024 * 1024; // 4 MB
  if (buffer.length > MAX_SIZE) {
    throw new Error('File size exceeds the 4 MB limit.');
  }

  const detected = detectImageType(buffer);
  if (!detected) {
    throw new Error('Invalid image format. Only authentic JPEG, PNG, and WebP files are allowed.');
  }

  const randomHex = crypto.randomBytes(6).toString('hex');
  const filename = `${Date.now()}_${randomHex}.${detected.ext}`;

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;
  const bucket = process.env.SUPABASE_BUCKET || 'laptop-photos';
  const isVercel = Boolean(process.env.VERCEL);

  if (supabaseUrl && serviceKey) {
    const uploadEndpoint = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/${bucket}/${filename}`;
    const res = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': detected.mime,
        'x-upsert': 'true',
      },
      body: buffer,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase Storage upload failed (${res.status}): ${errText}`);
    }

    const publicUrl = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/${bucket}/${filename}`;
    return { url: publicUrl, filename };
  }

  // If on Vercel without Supabase configured:
  if (isVercel) {
    throw new Error('Supabase Storage credentials (SUPABASE_URL, SUPABASE_SERVICE_KEY) are required on Vercel.');
  }

  // Local filesystem fallback (local development / testing only)
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const filepath = path.join(uploadsDir, filename);
  fs.writeFileSync(filepath, buffer);

  return { url: `/uploads/${filename}`, filename };
}
