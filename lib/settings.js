import { q } from './db';

export const DEFAULT_SETTINGS = {
  shop_name: 'Bharat Tech Solutions',
  whatsapp_number: '919773746917',
  phone: '+91 97737 46917',
  address: 'Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi, 110092',
  email: 'contact@bharattechsolutions.in',
  hours: '10 AM to 8 PM (Sunday closed)',
};

export function mapsLink(address) {
  const query = encodeURIComponent(
    address || 'Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi, 110092'
  );
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function normalizePhone(n) {
  if (!n) return '';
  let digits = String(n).replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    digits = '91' + digits;
  }
  return digits;
}

export function waLink(number, text) {
  const normalized = normalizePhone(number);
  const encodedText = encodeURIComponent(text || '');
  return `https://wa.me/${normalized}?text=${encodedText}`;
}

export function formatRupees(amount) {
  if (amount == null || isNaN(amount)) return '₹0';
  return '₹' + Number(amount).toLocaleString('en-IN');
}

export function productMessage(p) {
  if (!p) return '';
  const lines = [];
  lines.push('Hi, I want this laptop:');
  
  const nameBrand = [p.name, p.brand ? `(${p.brand})` : ''].filter(Boolean).join(' ');
  if (nameBrand) lines.push(nameBrand);
  
  if (p.price != null) {
    lines.push(`Price: ₹${Number(p.price).toLocaleString('en-IN')}`);
  }
  
  const specs = [p.processor, p.ram, p.storage].filter(Boolean).join(' | ');
  if (specs) lines.push(specs);
  
  if (p.condition) {
    lines.push(`Condition: ${p.condition}`);
  }
  
  if (p.warranty) {
    lines.push(`Warranty: ${p.warranty}`);
  }
  
  lines.push('Is it available?');
  return lines.join('\n');
}

export async function getSettings() {
  try {
    const rows = await q('SELECT key, value FROM settings');
    const settings = { ...DEFAULT_SETTINGS };
    if (rows && rows.length > 0) {
      for (const row of rows) {
        if (row.key) {
          settings[row.key] = row.value ?? '';
        }
      }
    }
    return settings;
  } catch (err) {
    console.warn('Could not read settings from DB, using defaults:', err.message);
    return { ...DEFAULT_SETTINGS };
  }
}

export async function updateSetting(key, value) {
  await q(
    `INSERT INTO settings (key, value)
     VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [key, value]
  );
}

export async function updateAllSettings(settingsObj) {
  for (const [key, value] of Object.entries(settingsObj)) {
    await updateSetting(key, value ?? '');
  }
}
