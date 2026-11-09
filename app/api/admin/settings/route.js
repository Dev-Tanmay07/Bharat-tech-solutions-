import { NextResponse } from 'next/server';
import { isOwner } from '@/lib/auth';
import { getSettings, updateAllSettings, normalizePhone } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authorized = await isOwner();
  if (!authorized) {
    return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
  }

  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request) {
  const authorized = await isOwner();
  if (!authorized) {
    return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const shop_name = String(body.shop_name || '').trim();
    if (!shop_name) {
      return NextResponse.json({ error: 'Shop name is required.' }, { status: 400 });
    }

    const rawWhatsapp = String(body.whatsapp_number || '').trim();
    const whatsapp_number = normalizePhone(rawWhatsapp);
    if (!whatsapp_number || whatsapp_number.length < 10) {
      return NextResponse.json(
        { error: 'Valid WhatsApp number is required (10 digits minimum).' },
        { status: 400 }
      );
    }

    const payload = {
      shop_name,
      whatsapp_number,
      phone: String(body.phone || '').trim(),
      address: String(body.address || '').trim(),
      email: String(body.email || '').trim(),
      hours: String(body.hours || '').trim(),
    };

    await updateAllSettings(payload);
    return NextResponse.json({ success: true, settings: payload, message: 'Settings updated successfully.' });
  } catch (err) {
    console.error('Update settings error:', err.message);
    return NextResponse.json({ error: err.message || 'Failed to update settings.' }, { status: 500 });
  }
}
