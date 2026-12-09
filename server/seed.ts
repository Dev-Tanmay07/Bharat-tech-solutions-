import crypto from 'node:crypto';
import type {
  AccessoryImage,
  AccessoryProduct,
  BannerItem,
  Brand,
  Category,
  ContactMessage,
  LaptopProduct,
  ProductImage,
  RentalInterest,
  RepairRequest,
  RepairRequestImage,
  ReviewItem,
  SiteSettings,
} from '../src/types/domain';
import { DEFAULT_BUSINESS_HOURS, OFFICIAL_ADDRESS, OFFICIAL_DIRECTIONS_URL, OFFICIAL_PHONE_DISPLAY, OFFICIAL_WHATSAPP_NUMBER } from '../src/utils/constants';
import { hashPassword } from './auth';

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  password_hash: string;
  password_salt: string;
  mfa_enabled: boolean;
  pending_mfa_code: string | null;
  pending_mfa_expires_at: number | null;
  recovery_code: string | null;
  recovery_expires_at: number | null;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRow {
  id: string;
  user_id: string;
  role: 'admin' | 'staff' | 'customer';
  created_at: string;
}

export interface InventoryRow {
  id: string;
  item_type: 'product' | 'accessory';
  item_id: string;
  stock_quantity: number;
  stock_status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  warehouse_note: string;
  updated_at: string;
}

export interface DatabaseSchema {
  profiles: ProfileRow[];
  user_roles: UserRoleRow[];
  brands: Brand[];
  categories: Category[];
  products: Omit<LaptopProduct, 'brand_name' | 'brand_slug' | 'category_name' | 'category_slug' | 'stock_quantity' | 'stock_status' | 'images'>[];
  product_images: ProductImage[];
  accessories: Omit<AccessoryProduct, 'category_name' | 'category_slug' | 'stock_quantity' | 'stock_status' | 'images'>[];
  accessory_images: AccessoryImage[];
  inventory: InventoryRow[];
  repair_requests: Omit<RepairRequest, 'images'>[];
  repair_request_images: RepairRequestImage[];
  site_settings: SiteSettings;
  rental_interest: RentalInterest[];
  contact_messages: ContactMessage[];
  reviews: ReviewItem[];
  banners: BannerItem[];
  activity_log: Array<{ id: string; action: string; actor: string; created_at: string }>;
}

const IMG_BUSINESS = '/src/assets/images/laptop_business_pro_1794677096297.jpg';
const IMG_SILVER = '/src/assets/images/laptop_ultrabook_silver_1794677097010.jpg';
const IMG_WORKSTATION = '/src/assets/images/laptop_workstation_dark_1794677096388.jpg';
const IMG_ACCESSORIES = '/src/assets/images/accessories_studio_set_1794677097601.jpg';
const IMG_REPAIR = '/src/assets/images/repair_precision_lab_1794677098474.jpg';
const IMG_RENTAL = '/src/assets/images/rental_workspace_hero_1794677097574.jpg';

export function buildInitialDatabase(): DatabaseSchema {
  const now = new Date().toISOString();
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@bharattechsolutions.in').trim().toLowerCase();
  let adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword === 'CHANGE_ME_STRONG_PASSWORD') {
    adminPassword = crypto.randomBytes(12).toString('base64url');
    console.warn(`[Admin Setup] ADMIN_PASSWORD not set. Generated one-time admin password for ${adminEmail}: ${adminPassword}`);
  }
  const { hash, salt } = hashPassword(adminPassword);
  const adminId = crypto.randomUUID();

  const brands: Brand[] = [
    { id: 'brand-dell', name: 'Dell', slug: 'dell', description: 'Enterprise Latitude, Precision, and XPS systems.', sort_order: 1, is_active: true },
    { id: 'brand-lenovo', name: 'Lenovo', slug: 'lenovo', description: 'ThinkPad X, T, and IdeaPad workstations.', sort_order: 2, is_active: true },
    { id: 'brand-hp', name: 'HP', slug: 'hp', description: 'EliteBook, ProBook, and ZBook series.', sort_order: 3, is_active: true },
    { id: 'brand-apple', name: 'Apple', slug: 'apple', description: 'Quality-checked MacBook Air and MacBook Pro laptops.', sort_order: 4, is_active: true },
    { id: 'brand-asus', name: 'ASUS', slug: 'asus', description: 'ZenBook, ExpertBook, and ROG performance laptops.', sort_order: 5, is_active: true },
    { id: 'brand-acer', name: 'Acer', slug: 'acer', description: 'Swift, Aspire, and Nitro everyday systems.', sort_order: 6, is_active: true },
  ];

  const categories: Category[] = [
    { id: 'cat-business', name: 'Business Laptops', slug: 'business-laptops', type: 'laptop', description: 'Enterprise-grade durability, TPM security, and matte FHD panels.', sort_order: 1, is_active: true },
    { id: 'cat-student', name: 'Student Laptops', slug: 'student-laptops', type: 'laptop', description: 'Lightweight, long-battery laptops built for study and coding.', sort_order: 2, is_active: true },
    { id: 'cat-office', name: 'Office Laptops', slug: 'office-laptops', type: 'laptop', description: 'Fast SSD-equipped systems for spreadsheets, accounts, and multitasking.', sort_order: 3, is_active: true },
    { id: 'cat-gaming', name: 'Gaming Laptops', slug: 'gaming-laptops', type: 'laptop', description: 'Dedicated GPU laptops tuned for high-refresh gaming and rendering.', sort_order: 4, is_active: true },
    { id: 'cat-professional', name: 'Professional Laptops', slug: 'professional-laptops', type: 'laptop', description: 'Mobile workstations and creator systems for CAD, editing, and AI.', sort_order: 5, is_active: true },
    { id: 'cat-budget', name: 'Budget Laptops', slug: 'budget-laptops', type: 'laptop', description: 'Value-tested everyday laptops under ₹25,000.', sort_order: 6, is_active: true },
    // Accessory categories (all 16 requested categories)
    { id: 'acc-chargers', name: 'Laptop Chargers', slug: 'laptop-chargers', type: 'accessory', description: 'Original and GaN USB-C / pin adapters.', sort_order: 1, is_active: true },
    { id: 'acc-batteries', name: 'Laptop Batteries', slug: 'laptop-batteries', type: 'accessory', description: 'Tested OEM replacement batteries.', sort_order: 2, is_active: true },
    { id: 'acc-wireless-mouse', name: 'Wireless Mouse', slug: 'wireless-mouse', type: 'accessory', description: 'Ergonomic Bluetooth and 2.4GHz mice.', sort_order: 3, is_active: true },
    { id: 'acc-wired-mouse', name: 'Wired Mouse', slug: 'wired-mouse', type: 'accessory', description: 'Precision optical USB mice.', sort_order: 4, is_active: true },
    { id: 'acc-keyboards', name: 'Keyboards', slug: 'keyboards', type: 'accessory', description: 'Wireless, mechanical, and replacement keyboards.', sort_order: 5, is_active: true },
    { id: 'acc-bags', name: 'Laptop Bags', slug: 'laptop-bags', type: 'accessory', description: 'Padded commuter backpacks and briefcases.', sort_order: 6, is_active: true },
    { id: 'acc-sleeves', name: 'Laptop Sleeves', slug: 'laptop-sleeves', type: 'accessory', description: 'Slim protective sleeves for 13" to 16" laptops.', sort_order: 7, is_active: true },
    { id: 'acc-cooling', name: 'Cooling Pads', slug: 'cooling-pads', type: 'accessory', description: 'Quiet dual-fan laptop cooling bases.', sort_order: 8, is_active: true },
    { id: 'acc-ssds', name: 'SSDs', slug: 'ssds', type: 'accessory', description: 'NVMe PCIe and SATA solid-state drives.', sort_order: 9, is_active: true },
    { id: 'acc-ram', name: 'RAM', slug: 'ram', type: 'accessory', description: 'DDR4 and DDR5 SODIMM laptop memory modules.', sort_order: 10, is_active: true },
    { id: 'acc-hubs', name: 'USB Hubs', slug: 'usb-hubs', type: 'accessory', description: 'Multi-port USB-C hubs with HDMI, Ethernet, and PD.', sort_order: 11, is_active: true },
    { id: 'acc-adapters', name: 'Adapters', slug: 'adapters', type: 'accessory', description: 'DisplayPort, VGA, LAN, and USB-C adapters.', sort_order: 12, is_active: true },
    { id: 'acc-hdmi', name: 'HDMI Cables', slug: 'hdmi-cables', type: 'accessory', description: 'High-speed 4K braided HDMI cables.', sort_order: 13, is_active: true },
    { id: 'acc-stands', name: 'Laptop Stands', slug: 'laptop-stands', type: 'accessory', description: 'Machined aluminum ergonomic desk risers.', sort_order: 14, is_active: true },
    { id: 'acc-headphones', name: 'Headphones', slug: 'headphones', type: 'accessory', description: 'Clear-mic headsets for meetings and study.', sort_order: 15, is_active: true },
    { id: 'acc-other', name: 'Other Accessories', slug: 'other-accessories', type: 'accessory', description: 'Cleaning kits, thermal paste, and webcams.', sort_order: 16, is_active: true },
  ];

  const products: DatabaseSchema['products'] = [
    {
      id: 'prod-lat-5420',
      name: 'Dell Latitude 5420 Enterprise',
      slug: 'dell-latitude-5420',
      brand_id: 'brand-dell',
      category_id: 'cat-business',
      model: 'Latitude 5420',
      sku: 'BTS-LAP-001',
      processor: 'Intel Core i5-1145G7 (11th Gen)',
      ram: '16 GB DDR4',
      storage: '512 GB NVMe SSD',
      graphics: 'Intel Iris Xe Graphics',
      display_size: '14.0"',
      screen_resolution: '1920 × 1080 Full HD IPS Anti-Glare',
      battery_info: '4-Cell 63Wh · Verified 85%+ Health (Up to 6 hrs)',
      operating_system: 'Windows 11 Pro (Licensed)',
      condition: 'Excellent',
      warranty: '6 Months Store Warranty',
      included_accessories: 'Original Dell 65W USB-C Power Adapter',
      short_description: 'Lightweight carbon-reinforced enterprise laptop with dual Thunderbolt 4 ports and crisp anti-glare display.',
      full_description:
        'The Dell Latitude 5420 combines 11th Gen Intel Core i5 responsiveness with a durable bio-based enterprise chassis. Every unit at Bharat Tech Solutions undergoes a 24-point hardware inspection, thermal repasting, and full SSD SMART diagnostic check before listing.',
      original_price: 89500,
      selling_price: 28500,
      is_featured: true,
      is_best_selling: true,
      is_latest: false,
      is_published: true,
      is_archived: false,
      created_at: '2026-10-12T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prod-tp-x1c9',
      name: 'Lenovo ThinkPad X1 Carbon Gen 9',
      slug: 'lenovo-thinkpad-x1-carbon-gen-9',
      brand_id: 'brand-lenovo',
      category_id: 'cat-professional',
      model: 'ThinkPad X1 Carbon Gen 9',
      sku: 'BTS-LAP-002',
      processor: 'Intel Core i7-1185G7 (11th Gen)',
      ram: '16 GB LPDDR4x',
      storage: '512 GB PCIe Gen4 NVMe SSD',
      graphics: 'Intel Iris Xe Graphics',
      display_size: '14.0"',
      screen_resolution: '1920 × 1200 WUXGA 16:10 IPS (400 nits)',
      battery_info: '57Wh Li-Ion · Verified 88%+ Health (Up to 7.5 hrs)',
      operating_system: 'Windows 11 Pro (Licensed)',
      condition: 'Like New',
      warranty: '6 Months Store Warranty',
      included_accessories: 'Original Lenovo 65W USB-C Charger',
      short_description: '1.13 kg ultralight carbon-weave flagship with 16:10 bright display and legendary ThinkPad backlit keyboard.',
      full_description:
        'Engineered for executives, developers, and consultants on the move, the ThinkPad X1 Carbon Gen 9 delivers a 16:10 anti-glare workspace, quad-array studio microphones, and silent dual-fan cooling.',
      original_price: 152000,
      selling_price: 45500,
      is_featured: true,
      is_best_selling: true,
      is_latest: true,
      is_published: true,
      is_archived: false,
      created_at: '2026-11-05T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prod-hp-840g8',
      name: 'HP EliteBook 840 G8',
      slug: 'hp-elitebook-840-g8',
      brand_id: 'brand-hp',
      category_id: 'cat-office',
      model: 'EliteBook 840 G8',
      sku: 'BTS-LAP-003',
      processor: 'Intel Core i5-1135G7 (11th Gen)',
      ram: '16 GB DDR4',
      storage: '512 GB NVMe SSD',
      graphics: 'Intel Iris Xe Graphics',
      display_size: '14.0"',
      screen_resolution: '1920 × 1080 Full HD IPS',
      battery_info: '53Wh · Verified 85%+ Health (Up to 6 hrs)',
      operating_system: 'Windows 11 Pro (Licensed)',
      condition: 'Excellent',
      warranty: '6 Months Store Warranty',
      included_accessories: 'Original HP 65W Smart Adapter',
      short_description: 'CNC anodized aluminum business chassis with Bang & Olufsen audio and whisper-quiet thermals.',
      full_description:
        'Built from precision-milled aluminum, the HP EliteBook 840 G8 is ideal for office productivity, corporate workflows, and hybrid meetings with clear dual-speaker acoustics and spill-resistant backlit keys.',
      original_price: 94000,
      selling_price: 29800,
      is_featured: true,
      is_best_selling: true,
      is_latest: false,
      is_published: true,
      is_archived: false,
      created_at: '2026-10-20T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prod-mac-m1',
      name: 'Apple MacBook Air M1 (13.3-inch)',
      slug: 'apple-macbook-air-m1-256',
      brand_id: 'brand-apple',
      category_id: 'cat-student',
      model: 'MacBook Air A2337 (M1)',
      sku: 'BTS-LAP-004',
      processor: 'Apple M1 8-Core Chip',
      ram: '8 GB Unified Memory',
      storage: '256 GB Apple NVMe SSD',
      graphics: 'Apple 7-Core Integrated GPU',
      display_size: '13.3"',
      screen_resolution: '2560 × 1600 Retina IPS True Tone',
      battery_info: '49.9Wh · Verified 90%+ Battery Health (Up to 11 hrs)',
      operating_system: 'macOS Sequoia',
      condition: 'Like New',
      warranty: '6 Months Store Warranty',
      included_accessories: 'Original Apple 30W USB-C Charger & Cable',
      short_description: 'Silent fanless Apple Silicon performance with Retina P3 display and all-day battery endurance.',
      full_description:
        'Tested thoroughly for True Tone, Touch ID, battery cycle count, and display uniformity. Ideal for university students, designers, and writers seeking silent efficiency.',
      original_price: 92900,
      selling_price: 46500,
      is_featured: true,
      is_best_selling: false,
      is_latest: true,
      is_published: true,
      is_archived: false,
      created_at: '2026-11-08T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prod-dell-prec-5550',
      name: 'Dell Precision 5550 Mobile Workstation',
      slug: 'dell-precision-5550-workstation',
      brand_id: 'brand-dell',
      category_id: 'cat-professional',
      model: 'Precision 5550',
      sku: 'BTS-LAP-005',
      processor: 'Intel Core i7-10850H (6-Core)',
      ram: '32 GB DDR4',
      storage: '1 TB NVMe SSD',
      graphics: 'NVIDIA Quadro T2000 (4 GB GDDR6)',
      display_size: '15.6"',
      screen_resolution: '1920 × 1200 InfinityEdge FHD+ (500 nits)',
      battery_info: '86Wh 6-Cell · Verified 86%+ Health',
      operating_system: 'Windows 11 Pro for Workstations',
      condition: 'Excellent',
      warranty: '6 Months Store Warranty',
      included_accessories: 'Original Dell 130W USB-C Power Adapter',
      short_description: 'CNC aluminum creator workstation with Quadro T2000 graphics and borderless 16:10 display.',
      full_description:
        'Tailored for AutoCAD, Premiere Pro, architectural visualization, and 3D workflows. Fresh thermal compound applied and stress-tested under sustained GPU load.',
      original_price: 195000,
      selling_price: 58900,
      is_featured: false,
      is_best_selling: false,
      is_latest: true,
      is_published: true,
      is_archived: false,
      created_at: '2026-11-10T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prod-asus-tuf-f15',
      name: 'ASUS TUF Gaming F15 RTX 3050',
      slug: 'asus-tuf-gaming-f15-rtx3050',
      brand_id: 'brand-asus',
      category_id: 'cat-gaming',
      model: 'FX506HC',
      sku: 'BTS-LAP-006',
      processor: 'Intel Core i5-11400H (6-Core)',
      ram: '16 GB DDR4',
      storage: '512 GB NVMe SSD',
      graphics: 'NVIDIA GeForce RTX 3050 (4 GB GDDR6)',
      display_size: '15.6"',
      screen_resolution: '1920 × 1080 144Hz Adaptive-Sync IPS',
      battery_info: '48Wh · Verified 84%+ Health',
      operating_system: 'Windows 11 Home (Licensed)',
      condition: 'Good',
      warranty: '3 Months Store Warranty',
      included_accessories: 'Original ASUS 180W Power Adapter',
      short_description: '144Hz high-refresh display paired with RTX 3050 graphics and dual-fan dust-cleaned cooling.',
      full_description:
        'Serviced with fresh cooling fan cleaning and high-conductivity thermal paste for consistent 1080p gaming and video rendering.',
      original_price: 78990,
      selling_price: 41900,
      is_featured: false,
      is_best_selling: true,
      is_latest: false,
      is_published: true,
      is_archived: false,
      created_at: '2026-10-25T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prod-tp-t490',
      name: 'Lenovo ThinkPad T490 Value Edition',
      slug: 'lenovo-thinkpad-t490',
      brand_id: 'brand-lenovo',
      category_id: 'cat-budget',
      model: 'ThinkPad T490',
      sku: 'BTS-LAP-007',
      processor: 'Intel Core i5-8365U (8th Gen)',
      ram: '16 GB DDR4',
      storage: '256 GB NVMe SSD',
      graphics: 'Intel UHD Graphics 620',
      display_size: '14.0"',
      screen_resolution: '1920 × 1080 Full HD IPS',
      battery_info: '50Wh · Verified 82%+ Health (Up to 5 hrs)',
      operating_system: 'Windows 11 Pro (Licensed)',
      condition: 'Good',
      warranty: '3 Months Store Warranty',
      included_accessories: 'Original Lenovo 65W USB-C Charger',
      short_description: 'Dependable, budget-conscious ThinkPad ideal for Tally, office administration, and student coding.',
      full_description:
        'A proven enterprise workhorse inspected for keyboard travel, display clarity, and battery stability—offering remarkable reliability under ₹22,000.',
      original_price: 74000,
      selling_price: 21500,
      is_featured: false,
      is_best_selling: true,
      is_latest: false,
      is_published: true,
      is_archived: false,
      created_at: '2026-10-15T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prod-acer-swift3',
      name: 'Acer Swift 3 Thin & Light',
      slug: 'acer-swift-3-ryzen-5',
      brand_id: 'brand-acer',
      category_id: 'cat-student',
      model: 'SF314-43',
      sku: 'BTS-LAP-008',
      processor: 'AMD Ryzen 5 5500U (6-Core)',
      ram: '8 GB LPDDR4x',
      storage: '512 GB NVMe SSD',
      graphics: 'AMD Radeon Graphics',
      display_size: '14.0"',
      screen_resolution: '1920 × 1080 Full HD IPS',
      battery_info: '48Wh · Verified 85%+ Health (Up to 6.5 hrs)',
      operating_system: 'Windows 11 Home (Licensed)',
      condition: 'Excellent',
      warranty: '3 Months Store Warranty',
      included_accessories: 'Original Acer 65W Power Adapter',
      short_description: 'Slim 1.2 kg brushed-metal student ultrabook powered by 6-core Ryzen 5 efficiency.',
      full_description:
        'Clean silver aluminum chassis with fast NVMe boot times, backlit keyboard, and verified Wi-Fi 6 connectivity.',
      original_price: 62999,
      selling_price: 24900,
      is_featured: false,
      is_best_selling: false,
      is_latest: true,
      is_published: true,
      is_archived: false,
      created_at: '2026-11-11T10:00:00.000Z',
      updated_at: now,
    },
  ];

  const product_images: ProductImage[] = [
    { id: 'pimg-1a', product_id: 'prod-lat-5420', url: IMG_BUSINESS, alt_text: 'Dell Latitude 5420 open studio front angle', is_primary: true, sort_order: 1 },
    { id: 'pimg-1b', product_id: 'prod-lat-5420', url: IMG_SILVER, alt_text: 'Dell Latitude 5420 side chassis view', is_primary: false, sort_order: 2 },
    { id: 'pimg-2a', product_id: 'prod-tp-x1c9', url: IMG_WORKSTATION, alt_text: 'Lenovo ThinkPad X1 Carbon Gen 9 dark profile', is_primary: true, sort_order: 1 },
    { id: 'pimg-2b', product_id: 'prod-tp-x1c9', url: IMG_BUSINESS, alt_text: 'Lenovo ThinkPad X1 Carbon Gen 9 keyboard deck', is_primary: false, sort_order: 2 },
    { id: 'pimg-3a', product_id: 'prod-hp-840g8', url: IMG_SILVER, alt_text: 'HP EliteBook 840 G8 silver aluminum studio shot', is_primary: true, sort_order: 1 },
    { id: 'pimg-3b', product_id: 'prod-hp-840g8', url: IMG_BUSINESS, alt_text: 'HP EliteBook 840 G8 angled display', is_primary: false, sort_order: 2 },
    { id: 'pimg-4a', product_id: 'prod-mac-m1', url: IMG_SILVER, alt_text: 'Apple MacBook Air M1 silver studio view', is_primary: true, sort_order: 1 },
    { id: 'pimg-4b', product_id: 'prod-mac-m1', url: IMG_RENTAL, alt_text: 'Apple MacBook Air M1 desk profile', is_primary: false, sort_order: 2 },
    { id: 'pimg-5a', product_id: 'prod-dell-prec-5550', url: IMG_WORKSTATION, alt_text: 'Dell Precision 5550 workstation studio shot', is_primary: true, sort_order: 1 },
    { id: 'pimg-6a', product_id: 'prod-asus-tuf-f15', url: IMG_WORKSTATION, alt_text: 'ASUS TUF Gaming F15 dark chassis', is_primary: true, sort_order: 1 },
    { id: 'pimg-7a', product_id: 'prod-tp-t490', url: IMG_BUSINESS, alt_text: 'Lenovo ThinkPad T490 front open angle', is_primary: true, sort_order: 1 },
    { id: 'pimg-8a', product_id: 'prod-acer-swift3', url: IMG_SILVER, alt_text: 'Acer Swift 3 silver ultrabook studio shot', is_primary: true, sort_order: 1 },
  ];

  const accessories: DatabaseSchema['accessories'] = [
    {
      id: 'acc-gan-65',
      name: '65W USB-C PD GaN Fast Laptop Charger',
      slug: '65w-usbc-pd-gan-charger',
      brand: 'Anker / Universal PD',
      category_id: 'acc-chargers',
      sku: 'BTS-ACC-001',
      original_price: 3499,
      selling_price: 1899,
      specifications: { Output: '65W USB-C Power Delivery 3.0', Compatibility: 'Dell, Lenovo, HP, MacBook, ASUS', Cable: 'Included 1.8m Braided Type-C', Safety: 'Over-voltage & Thermal Protection' },
      description: 'Compact Gallium Nitride power adapter delivering stable 65W fast charging for modern USB-C laptops with surge protection.',
      is_published: true,
      is_archived: false,
      created_at: '2026-10-10T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'acc-hub-7in1',
      name: '7-in-1 Aluminum USB-C Multiport Hub',
      slug: '7-in-1-aluminum-usbc-hub',
      brand: 'Satechi / ProDock',
      category_id: 'acc-hubs',
      sku: 'BTS-ACC-002',
      original_price: 3999,
      selling_price: 2250,
      specifications: { Video: '4K @ 60Hz HDMI', Ports: '2× USB 3.0, SD/TF Card, 100W PD Pass-through', Enclosure: 'Space Grey Anodized Aluminum' },
      description: 'Precision-milled aluminum USB-C dock adding instant HDMI, high-speed USB-A ports, SD reader, and 100W pass-through charging.',
      is_published: true,
      is_archived: false,
      created_at: '2026-10-14T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'acc-mouse-mx',
      name: 'Ergonomic Multi-Device Wireless Mouse',
      slug: 'ergonomic-multi-device-wireless-mouse',
      brand: 'Logitech',
      category_id: 'acc-wireless-mouse',
      sku: 'BTS-ACC-003',
      original_price: 4995,
      selling_price: 2950,
      specifications: { Connectivity: 'Bluetooth Low Energy + USB Receiver', Sensor: '4000 DPI Darkfield Tracking', Battery: 'USB-C Rechargeable (Up to 70 Days)' },
      description: 'Sculpted ergonomic wireless mouse with silent electromagnetic scroll wheel and seamless 3-device switching.',
      is_published: true,
      is_archived: false,
      created_at: '2026-10-18T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'acc-ssd-1tb',
      name: '1 TB PCIe Gen4 NVMe M.2 Internal SSD',
      slug: '1tb-pcie-gen4-nvme-ssd',
      brand: 'Crucial / WD',
      category_id: 'acc-ssds',
      sku: 'BTS-ACC-004',
      original_price: 8900,
      selling_price: 5490,
      specifications: { Capacity: '1 TB (M.2 2280)', Interface: 'PCIe Gen4 x4 NVMe', ReadSpeed: 'Up to 5000 MB/s', Installation: 'Free fitment at East Vinod Nagar store' },
      description: 'High-endurance NVMe solid-state drive for instant Windows boot times and heavy project storage. Free installation available in-store.',
      is_published: true,
      is_archived: false,
      created_at: '2026-10-22T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'acc-ram-16gb',
      name: '16 GB DDR4 3200MHz Laptop SODIMM RAM',
      slug: '16gb-ddr4-3200-sodimm-ram',
      brand: 'Crucial / Samsung',
      category_id: 'acc-ram',
      sku: 'BTS-ACC-005',
      original_price: 4200,
      selling_price: 2650,
      specifications: { Capacity: '16 GB Single Stick', Speed: '3200 MT/s DDR4', FormFactor: '260-Pin SODIMM Laptop Memory' },
      description: 'Tested dual-rank DDR4 laptop memory module to eliminate multitasking bottlenecks across Chrome, Excel, and developer IDEs.',
      is_published: true,
      is_archived: false,
      created_at: '2026-10-25T10:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'acc-stand-alu',
      name: 'Foldable Anodized Aluminum Laptop Stand',
      slug: 'foldable-aluminum-laptop-stand',
      brand: 'Bharat Tech Essentials',
      category_id: 'acc-stands',
      sku: 'BTS-ACC-006',
      original_price: 1999,
      selling_price: 1150,
      specifications: { Material: 'CNC Brushed Aluminum Alloy', Compatibility: '11" to 16" Laptops', Angles: '6-Level Height Adjustment' },
      description: 'Sturdy open-bridge ergonomic riser that improves posture and increases under-chassis airflow during sustained workloads.',
      is_published: true,
      is_archived: false,
      created_at: '2026-10-28T10:00:00.000Z',
      updated_at: now,
    },
  ];

  const accessory_images: AccessoryImage[] = [
    { id: 'aimg-1', accessory_id: 'acc-gan-65', url: IMG_ACCESSORIES, alt_text: '65W USB-C PD GaN Fast Charger studio flat-lay', is_primary: true, sort_order: 1 },
    { id: 'aimg-2', accessory_id: 'acc-hub-7in1', url: IMG_ACCESSORIES, alt_text: '7-in-1 Aluminum USB-C Hub studio flat-lay', is_primary: true, sort_order: 1 },
    { id: 'aimg-3', accessory_id: 'acc-mouse-mx', url: IMG_ACCESSORIES, alt_text: 'Ergonomic Multi-Device Wireless Mouse', is_primary: true, sort_order: 1 },
    { id: 'aimg-4', accessory_id: 'acc-ssd-1tb', url: IMG_REPAIR, alt_text: '1 TB NVMe M.2 SSD upgrade component', is_primary: true, sort_order: 1 },
    { id: 'aimg-5', accessory_id: 'acc-ram-16gb', url: IMG_REPAIR, alt_text: '16 GB DDR4 SODIMM laptop RAM upgrade', is_primary: true, sort_order: 1 },
    { id: 'aimg-6', accessory_id: 'acc-stand-alu', url: IMG_RENTAL, alt_text: 'Foldable Aluminum Laptop Stand desk setup', is_primary: true, sort_order: 1 },
  ];

  const inventory: InventoryRow[] = [
    { id: 'inv-1', item_type: 'product', item_id: 'prod-lat-5420', stock_quantity: 5, stock_status: 'In Stock', warehouse_note: 'Shelf A1 - Tested', updated_at: now },
    { id: 'inv-2', item_type: 'product', item_id: 'prod-tp-x1c9', stock_quantity: 2, stock_status: 'Low Stock', warehouse_note: 'Shelf A2 - Clean units', updated_at: now },
    { id: 'inv-3', item_type: 'product', item_id: 'prod-hp-840g8', stock_quantity: 4, stock_status: 'In Stock', warehouse_note: 'Shelf B1', updated_at: now },
    { id: 'inv-4', item_type: 'product', item_id: 'prod-mac-m1', stock_quantity: 2, stock_status: 'Low Stock', warehouse_note: 'Display Cabinet', updated_at: now },
    { id: 'inv-5', item_type: 'product', item_id: 'prod-dell-prec-5550', stock_quantity: 1, stock_status: 'Low Stock', warehouse_note: 'Workstation Rack', updated_at: now },
    { id: 'inv-6', item_type: 'product', item_id: 'prod-asus-tuf-f15', stock_quantity: 3, stock_status: 'In Stock', warehouse_note: 'Shelf C1', updated_at: now },
    { id: 'inv-7', item_type: 'product', item_id: 'prod-tp-t490', stock_quantity: 6, stock_status: 'In Stock', warehouse_note: 'Shelf B3', updated_at: now },
    { id: 'inv-8', item_type: 'product', item_id: 'prod-acer-swift3', stock_quantity: 3, stock_status: 'In Stock', warehouse_note: 'Shelf C2', updated_at: now },
    { id: 'inv-a1', item_type: 'accessory', item_id: 'acc-gan-65', stock_quantity: 12, stock_status: 'In Stock', warehouse_note: 'Accessory Drawer 1', updated_at: now },
    { id: 'inv-a2', item_type: 'accessory', item_id: 'acc-hub-7in1', stock_quantity: 8, stock_status: 'In Stock', warehouse_note: 'Accessory Drawer 2', updated_at: now },
    { id: 'inv-a3', item_type: 'accessory', item_id: 'acc-mouse-mx', stock_quantity: 6, stock_status: 'In Stock', warehouse_note: 'Accessory Drawer 3', updated_at: now },
    { id: 'inv-a4', item_type: 'accessory', item_id: 'acc-ssd-1tb', stock_quantity: 9, stock_status: 'In Stock', warehouse_note: 'Upgrade Vault', updated_at: now },
    { id: 'inv-a5', item_type: 'accessory', item_id: 'acc-ram-16gb', stock_quantity: 10, stock_status: 'In Stock', warehouse_note: 'Upgrade Vault', updated_at: now },
    { id: 'inv-a6', item_type: 'accessory', item_id: 'acc-stand-alu', stock_quantity: 7, stock_status: 'In Stock', warehouse_note: 'Display Shelf', updated_at: now },
  ];

  const reviews: ReviewItem[] = [
    {
      id: 'rev-1',
      customer_name: 'Vikramaditya Nair',
      role_or_org: 'Software Consultant · Preet Vihar, New Delhi',
      rating: 5,
      before_context: 'Needed a fast, reliable ThinkPad X1 Carbon within ₹50,000 without risking unverified online listings.',
      outcome_quote: 'Inspected the exact unit in person at East Vinod Nagar, verified battery health on the spot, and have used it daily for 5 months with zero issues.',
      is_published: true,
      created_at: '2026-10-05T10:00:00.000Z',
    },
    {
      id: 'rev-2',
      customer_name: 'Ananya Deshmukh',
      role_or_org: 'Architecture Student · Mayur Vihar, Delhi',
      rating: 5,
      before_context: 'My old workstation was thermal-throttling and needed both a display hinge repair and NVMe SSD upgrade before jury week.',
      outcome_quote: 'Bharat Tech Solutions diagnosed the hinge and cooling fan within an hour, shared a transparent quote, and delivered it back running cool and fast.',
      is_published: true,
      created_at: '2026-10-18T10:00:00.000Z',
    },
    {
      id: 'rev-3',
      customer_name: 'Rajeshwar Kapoor',
      role_or_org: 'Operations Director · Noida Sector 18',
      rating: 5,
      before_context: 'Outfitting a 6-person accounting desk with uniform enterprise laptops under a strict capital budget.',
      outcome_quote: 'Picked up six Dell Latitude 5420 units in Excellent grade with matching chargers and clear store warranty documentation.',
      is_published: true,
      created_at: '2026-11-01T10:00:00.000Z',
    },
  ];

  const banners: BannerItem[] = [
    {
      id: 'ban-1',
      title: 'Precision-Tested Enterprise Hardware',
      subtitle: 'Every refurbished laptop clears a 24-point hardware, thermal, and battery check before reaching our shelf.',
      image_url: IMG_REPAIR,
      cta_label: 'Explore Repair & Inspection',
      cta_href: '/repair',
      placement: 'homepage-craft',
      is_active: true,
      sort_order: 1,
    },
    {
      id: 'ban-2',
      title: 'Flexible Laptop Rentals — Coming Soon',
      subtitle: 'Short-term and monthly plans for students, founders, and project teams in Delhi NCR.',
      image_url: IMG_RENTAL,
      cta_label: 'Register Rental Interest',
      cta_href: '/rent',
      placement: 'homepage-rental',
      is_active: true,
      sort_order: 2,
    },
  ];

  const repair_requests: DatabaseSchema['repair_requests'] = [
    {
      id: 'rep-seed-1',
      enquiry_code: 'BTS-REP-2611-101',
      customer_name: 'Siddharth Verma',
      mobile_number: '9811456721',
      laptop_brand: 'Dell',
      laptop_model: 'Inspiron 5502',
      repair_type: 'Laptop Screen Replacement',
      problem_description: 'Vertical display lines appeared after accidental lid pressure; external HDMI monitor works normally.',
      preferred_contact_method: 'WhatsApp',
      status: 'Inspection Pending',
      internal_notes: 'Customer planning to visit East Vinod Nagar store on Saturday afternoon.',
      estimated_cost: '₹4,800 – ₹5,500',
      is_archived: false,
      created_at: '2026-11-12T08:15:00.000Z',
      updated_at: '2026-11-12T08:15:00.000Z',
    },
  ];

  const site_settings: SiteSettings = {
    id: 'default-settings',
    business_name: 'Bharat Tech Solutions',
    phone: OFFICIAL_PHONE_DISPLAY,
    whatsapp_number: OFFICIAL_WHATSAPP_NUMBER,
    address: OFFICIAL_ADDRESS,
    directions_url: OFFICIAL_DIRECTIONS_URL,
    maps_embed_query: 'Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi 110091',
    hero_headline: 'Premium Technology. Smarter Choices.',
    hero_subheadline:
      'Discover quality-tested refurbished laptops, essential accessories, and reliable laptop repair services at Bharat Tech Solutions.',
    warranty_summary:
      'Every refurbished laptop includes a documented 3 to 6-month hardware store warranty covering motherboard, RAM, SSD, and functional components.',
    rental_coming_soon_enabled: true,
    rental_headline: 'Need a Laptop Without Buying One?',
    rental_subheading: 'Flexible laptop rental solutions are coming soon to Bharat Tech Solutions.',
    footer_tagline:
      'Quality-tested refurbished laptops, genuine accessories, and transparent component-level repair services in East Vinod Nagar, New Delhi.',
    social_links: {
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
      linkedin: 'https://linkedin.com',
      youtube: 'https://youtube.com',
    },
    business_hours: DEFAULT_BUSINESS_HOURS,
    faqs: [
      {
        question: 'How does Bharat Tech Solutions test refurbished laptops before sale?',
        answer:
          'Every laptop goes through a 24-point physical and diagnostic checklist covering CPU stress temperatures, RAM stability, NVMe SSD SMART health, battery wear percentage, display dead-pixel inspection, keyboard/trackpad response, webcam, speakers, and every USB/HDMI/charging port.',
      },
      {
        question: 'Can I inspect a laptop in person before confirming on WhatsApp?',
        answer:
          'Yes. You can message us on WhatsApp (+91 99996 29747) to confirm live stock and visit our East Vinod Nagar, New Delhi store between 11:00 AM and 7:00 PM (Monday to Saturday) to test the exact unit yourself.',
      },
      {
        question: 'Do you sell online or offer home checkout on the website?',
        answer:
          'No. We believe refurbished hardware and repair diagnostics deserve direct verification. All enquiries happen personally via WhatsApp or phone so you receive accurate unit photos, serial details, and honest availability before deciding.',
      },
      {
        question: 'What does the store warranty cover?',
        answer:
          'Our store warranty (3 or 6 months as listed on each product) covers internal hardware defects including motherboard, processor, RAM, SSD, and display controller failures under normal use. Physical impact, liquid damage, and unauthorized tampering are excluded.',
      },
      {
        question: 'How long do laptop repairs and SSD/RAM upgrades take?',
        answer:
          'RAM upgrades, SSD upgrades, battery replacements, and standard screen replacements are often completed the same day when parts are in stock. Motherboard and hinge diagnostics typically take 24 to 72 hours after estimate approval.',
      },
    ],
    policies: {
      privacy_policy:
        'Bharat Tech Solutions respects your privacy. Information submitted through our Repair Enquiry, Rental Interest, or Contact forms (including your name, phone number, email address, laptop model, and optional photos) is used solely to respond to your enquiry, prepare diagnostic estimates, and coordinate service at our East Vinod Nagar, New Delhi store. We never sell or rent customer contact information to third parties. For data removal or record updates, contact us at +91 99996 29747.',
      terms_and_conditions:
        'All product specifications, pricing in Indian Rupees (INR), and stock statuses displayed on Bharat Tech Solutions are maintained by our store team and subject to live stock confirmation via WhatsApp or in-person visit. Refurbished devices are pre-owned enterprise or consumer hardware inspected and graded as Like New, Excellent, Good, or Fair. Repair estimates are shared after physical diagnostic inspection and work proceeds only upon customer approval.',
      warranty_policy:
        'Each refurbished laptop sold by Bharat Tech Solutions carries the specific store warranty duration stated on its product page and invoice (typically 3 Months or 6 Months). Warranty covers functional hardware failures of internal components under standard operating conditions. Battery endurance is tested prior to sale and normal consumable wear, accidental breakage, liquid spills, power surge damage, or third-party repair tampering are not covered.',
      return_and_refund_policy:
        'Customers are encouraged to thoroughly test their refurbished laptop or accessory at our East Vinod Nagar store or review all diagnostic checks prior to handover. If a covered hardware issue arises within 7 days of purchase that cannot be resolved via store repair, we offer a replacement of equal value or a fair resolution in accordance with your purchase invoice terms. Customized upgrades and completed repair labor are non-refundable.',
      shipping_policy:
        'Bharat Tech Solutions primarily serves customers through direct store pickup and in-person inspection at Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi, 110091. Local Delhi NCR courier or technician-assisted delivery may be arranged directly via WhatsApp (+91 99996 29747) depending on device value and location.',
    },
    updated_at: now,
  };

  return {
    profiles: [
      {
        id: adminId,
        email: adminEmail,
        full_name: 'Store Administrator',
        phone: OFFICIAL_PHONE_DISPLAY,
        password_hash: hash,
        password_salt: salt,
        mfa_enabled: false,
        pending_mfa_code: null,
        pending_mfa_expires_at: null,
        recovery_code: null,
        recovery_expires_at: null,
        created_at: now,
        updated_at: now,
      },
    ],
    user_roles: [
      {
        id: crypto.randomUUID(),
        user_id: adminId,
        role: 'admin',
        created_at: now,
      },
    ],
    brands,
    categories,
    products,
    product_images,
    accessories,
    accessory_images,
    inventory,
    repair_requests,
    repair_request_images: [],
    site_settings,
    rental_interest: [],
    contact_messages: [],
    reviews,
    banners,
    activity_log: [
      {
        id: crypto.randomUUID(),
        action: 'Initial catalog and store settings seeded',
        actor: 'System',
        created_at: now,
      },
    ],
  };
}
