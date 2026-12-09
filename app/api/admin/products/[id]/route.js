import { NextResponse } from 'next/server';
import { isOwner } from '@/lib/auth';
import {
  isValidId,
  validateProduct,
  updateProduct,
  patchProductStock,
  deleteProduct,
  getProductById,
} from '@/lib/products';

export const dynamic = 'force-dynamic';

export async function PUT(request, { params }) {
  const authorized = await isOwner();
  if (!authorized) {
    return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
  }

  const { id } = params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: 'Product ID must be numeric digits only.' }, { status: 400 });
  }

  const existing = await getProductById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const validation = validateProduct(body);

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const updated = await updateProduct(id, validation.sanitized);
    return NextResponse.json({ success: true, product: updated });
  } catch (err) {
    console.error(`Update product #${id} error:`, err.message);
    return NextResponse.json({ error: err.message || 'Failed to update product.' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const authorized = await isOwner();
  if (!authorized) {
    return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
  }

  const { id } = params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: 'Product ID must be numeric digits only.' }, { status: 400 });
  }

  const existing = await getProductById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    if (body.in_stock === undefined) {
      return NextResponse.json({ error: 'Missing in_stock parameter in request body.' }, { status: 400 });
    }

    const updated = await patchProductStock(id, Boolean(body.in_stock));
    return NextResponse.json({ success: true, product: updated });
  } catch (err) {
    console.error(`Patch product #${id} stock error:`, err.message);
    return NextResponse.json({ error: err.message || 'Failed to update stock status.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const authorized = await isOwner();
  if (!authorized) {
    return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
  }

  const { id } = params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: 'Product ID must be numeric digits only.' }, { status: 400 });
  }

  const existing = await getProductById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }

  try {
    await deleteProduct(id);
    return NextResponse.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err) {
    console.error(`Delete product #${id} error:`, err.message);
    return NextResponse.json({ error: err.message || 'Failed to delete product.' }, { status: 500 });
  }
}
