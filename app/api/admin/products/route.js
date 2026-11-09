import { NextResponse } from 'next/server';
import { isOwner } from '@/lib/auth';
import { validateProduct, createProduct } from '@/lib/products';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const authorized = await isOwner();
  if (!authorized) {
    return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const validation = validateProduct(body);

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const created = await createProduct(validation.sanitized);
    return NextResponse.json({ success: true, product: created }, { status: 201 });
  } catch (err) {
    console.error('Create product error:', err.message);
    return NextResponse.json({ error: err.message || 'Failed to create product.' }, { status: 500 });
  }
}
