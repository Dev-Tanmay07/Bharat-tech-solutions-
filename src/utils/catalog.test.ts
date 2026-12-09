import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDiscountPercent,
  EMPTY_LAPTOP_FILTERS,
  filterAndSortLaptops,
  formatINR,
  validateRepairForm,
} from './catalog';
import type { LaptopProduct } from '../types/domain';

const sampleLaptops: LaptopProduct[] = [
  {
    id: '1',
    name: 'Dell Latitude 5420',
    slug: 'dell-latitude-5420',
    brand_id: 'b1',
    brand_name: 'Dell',
    brand_slug: 'dell',
    category_id: 'c1',
    category_name: 'Business Laptops',
    category_slug: 'business-laptops',
    model: 'Latitude 5420',
    sku: 'BTS-001',
    processor: 'Intel Core i5 11th Gen',
    ram: '16 GB',
    storage: '512 GB NVMe SSD',
    graphics: 'Intel Iris Xe',
    display_size: '14.0"',
    screen_resolution: '1920x1080 FHD IPS',
    battery_info: 'Up to 6 hours',
    operating_system: 'Windows 11 Pro',
    condition: 'Excellent',
    warranty: '6 Months',
    included_accessories: 'Original 65W Type-C Adapter',
    short_description: 'Business ultrabook',
    full_description: 'Full description',
    original_price: 88000,
    selling_price: 28500,
    is_featured: true,
    is_best_selling: true,
    is_latest: false,
    is_published: true,
    is_archived: false,
    stock_quantity: 4,
    stock_status: 'In Stock',
    images: [],
    created_at: '2026-10-01T10:00:00.000Z',
    updated_at: '2026-10-01T10:00:00.000Z',
  },
  {
    id: '2',
    name: 'Lenovo ThinkPad X1 Carbon Gen 9',
    slug: 'lenovo-thinkpad-x1-carbon-g9',
    brand_id: 'b2',
    brand_name: 'Lenovo',
    brand_slug: 'lenovo',
    category_id: 'c2',
    category_name: 'Professional Laptops',
    category_slug: 'professional-laptops',
    model: 'X1 Carbon Gen 9',
    sku: 'BTS-002',
    processor: 'Intel Core i7 11th Gen',
    ram: '16 GB',
    storage: '512 GB NVMe SSD',
    graphics: 'Intel Iris Xe',
    display_size: '14.0"',
    screen_resolution: '1920x1200 FHD+ IPS',
    battery_info: 'Up to 7 hours',
    operating_system: 'Windows 11 Pro',
    condition: 'Like New',
    warranty: '6 Months',
    included_accessories: 'Original 65W Type-C Adapter',
    short_description: 'Carbon fiber ultrabook',
    full_description: 'Full description',
    original_price: 145000,
    selling_price: 44500,
    is_featured: false,
    is_best_selling: false,
    is_latest: true,
    is_published: true,
    is_archived: false,
    stock_quantity: 2,
    stock_status: 'Low Stock',
    images: [],
    created_at: '2026-11-01T10:00:00.000Z',
    updated_at: '2026-11-01T10:00:00.000Z',
  },
];

test('formatINR formats Indian currency grouping cleanly', () => {
  assert.equal(formatINR(28500), '₹28,500');
  assert.equal(formatINR(145000), '₹1,45,000');
});

test('calculateDiscountPercent computes percentage accurately', () => {
  assert.equal(calculateDiscountPercent(100000, 30000), 70);
  assert.equal(calculateDiscountPercent(50000, 50000), 0);
});

test('filterAndSortLaptops filters by brand and sorts by price ascending/descending', () => {
  const dellOnly = filterAndSortLaptops(
    sampleLaptops,
    { ...EMPTY_LAPTOP_FILTERS, brandSlug: 'dell' },
    'featured',
  );
  assert.equal(dellOnly.length, 1);
  assert.equal(dellOnly[0].sku, 'BTS-001');

  const desc = filterAndSortLaptops(sampleLaptops, EMPTY_LAPTOP_FILTERS, 'price-desc');
  assert.equal(desc[0].sku, 'BTS-002');
});

test('validateRepairForm rejects incomplete mobile and short description', () => {
  const errs = validateRepairForm({
    customer_name: 'A',
    mobile_number: '123',
    laptop_brand: '',
    laptop_model: '',
    repair_type: '',
    problem_description: 'broken',
  });
  assert.ok(errs.customer_name);
  assert.ok(errs.mobile_number);
  assert.ok(errs.laptop_brand);
  assert.ok(errs.laptop_model);
  assert.ok(errs.repair_type);
  assert.ok(errs.problem_description);

  const valid = validateRepairForm({
    customer_name: 'Rohan Mehta',
    mobile_number: '9811223344',
    laptop_brand: 'HP',
    laptop_model: 'EliteBook 840 G8',
    repair_type: 'Battery Replacement',
    problem_description: 'Battery drains within 20 minutes even after full charge.',
  });
  assert.deepEqual(valid, {});
});
