import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAccessoryWhatsAppUrl,
  buildLaptopWhatsAppUrl,
  buildRepairWhatsAppUrl,
  normalizeWhatsAppDigits,
} from './whatsapp';

test('normalizes +91 99996 29747 to 919999629747', () => {
  assert.equal(normalizeWhatsAppDigits('+91 99996 29747'), '919999629747');
});

test('builds properly encoded laptop WhatsApp enquiry URL with SKU and product URL', () => {
  const url = buildLaptopWhatsAppUrl(
    {
      name: 'Dell Latitude 5420',
      brand_name: 'Dell',
      model: 'Latitude 5420',
      sku: 'BTS-001',
      selling_price: 28500,
      condition: 'Excellent',
    },
    'https://bharattechsolutions.in/laptops/dell-latitude-5420',
    '+919999629747',
  );
  assert.ok(url.startsWith('https://wa.me/919999629747?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.match(decoded, /Dell Latitude 5420/);
  assert.match(decoded, /BTS-001/);
  assert.match(decoded, /Excellent/);
  assert.match(decoded, /https:\/\/bharattechsolutions\.in\/laptops\/dell-latitude-5420/);
});

test('builds accessory and repair WhatsApp URLs cleanly', () => {
  const accUrl = buildAccessoryWhatsAppUrl(
    { name: '65W USB-C GaN Charger', brand: 'Anker', sku: 'ACC-101', selling_price: 2499 },
    'https://example.com/accessories/65w-gan',
  );
  assert.ok(accUrl.includes('ACC-101'));

  const repUrl = buildRepairWhatsAppUrl({
    enquiry_code: 'BTS-REP-2026-001',
    customer_name: 'Aarav Sharma',
    mobile_number: '9876543210',
    laptop_brand: 'Lenovo',
    laptop_model: 'ThinkPad T14',
    repair_type: 'SSD Upgrade',
    problem_description: 'Need 1TB NVMe SSD upgrade and Windows setup',
    preferred_contact_method: 'WhatsApp',
  });
  const decoded = decodeURIComponent(repUrl.split('?text=')[1]);
  assert.match(decoded, /BTS-REP-2026-001/);
  assert.match(decoded, /ThinkPad T14/);
});
