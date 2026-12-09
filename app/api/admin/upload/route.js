import { NextResponse } from 'next/server';
import { isOwner } from '@/lib/auth';
import { uploadPhoto } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const authorized = await isOwner();
  if (!authorized) {
    return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided in form data.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length > 4 * 1024 * 1024) {
      return NextResponse.json({ error: 'File exceeds the 4 MB limit.' }, { status: 400 });
    }

    const result = await uploadPhoto(buffer);
    return NextResponse.json({ success: true, url: result.url, filename: result.filename });
  } catch (err) {
    console.error('Upload handler error:', err.message);
    return NextResponse.json({ error: err.message || 'Photo upload failed.' }, { status: 400 });
  }
}
