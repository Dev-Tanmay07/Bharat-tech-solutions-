import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AccessoryProduct,
  AdminDashboardStats,
  LaptopProduct,
  RepairRequest,
  StockStatus,
} from '../src/types/domain';
import type { SupabaseClient } from '@supabase/supabase-js';
import { buildInitialDatabase, type DatabaseSchema } from './seed';
import { buildSnapshot, createSupabaseClient, loadRemote, syncChanges, uploadToStorage, type Snapshot } from './supabaseSync';

const DATA_DIR = path.resolve('server/data');
const DB_FILE = path.join(DATA_DIR, 'store.json');

export class StoreDatabase {
  private state!: DatabaseSchema;
  private supabase: SupabaseClient | null = null;
  private snapshot: Snapshot = new Map();
  private syncChain: Promise<void> = Promise.resolve();
  private syncQueued = false;

  /** Loads data from Supabase (when configured) or the local file. Must finish before serving requests. */
  async init(client: SupabaseClient | null = createSupabaseClient()): Promise<void> {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    let local: DatabaseSchema | null = null;
    if (fs.existsSync(DB_FILE)) {
      try {
        local = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DatabaseSchema;
      } catch {
        local = null;
      }
    }

    this.supabase = client;
    if (!client) {
      this.state = local ?? buildInitialDatabase();
      this.persistLocal();
      console.log('Storage: local file (server/data/store.json). Supabase is not configured.');
      return;
    }

    const remote = await loadRemote(client);
    if (remote) {
      this.state = remote;
      this.snapshot = buildSnapshot(remote);
      console.log('Storage: Supabase (loaded existing data).');
    } else {
      this.state = local ?? buildInitialDatabase();
      this.snapshot = new Map();
      await syncChanges(client, this.state, this.snapshot);
      console.log(`Storage: Supabase (first run, ${local ? 'imported local store.json' : 'seeded starter catalog'}).`);
    }
    this.persistLocal();
  }

  /** Uploads a photo to Supabase Storage. Returns null when Supabase is not configured. */
  async uploadImage(filename: string, buffer: Buffer, contentType: string): Promise<string | null> {
    if (!this.supabase) return null;
    return uploadToStorage(this.supabase, filename, buffer, contentType);
  }

  /** Waits for pending Supabase writes (used on shutdown). */
  async flush(): Promise<void> {
    this.queueSync();
    await this.syncChain;
  }

  private persistLocal(): void {
    const tempFile = `${DB_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(this.state, null, 2), 'utf8');
    fs.renameSync(tempFile, DB_FILE);
  }

  private queueSync(): void {
    const client = this.supabase;
    if (!client || this.syncQueued) return;
    this.syncQueued = true;
    this.syncChain = this.syncChain.then(async () => {
      this.syncQueued = false;
      try {
        await syncChanges(client, this.state, this.snapshot);
      } catch (err) {
        console.error('[Supabase sync]', err instanceof Error ? err.message : err, '- will retry in 15s');
        setTimeout(() => this.queueSync(), 15000).unref();
      }
    });
  }

  private persist(): void {
    this.persistLocal();
    this.queueSync();
  }

  private logActivity(action: string, actor: string): void {
    this.state.activity_log.unshift({
      id: crypto.randomUUID(),
      action,
      actor,
      created_at: new Date().toISOString(),
    });
    if (this.state.activity_log.length > 40) {
      this.state.activity_log = this.state.activity_log.slice(0, 40);
    }
  }

  getRawState(): DatabaseSchema {
    return this.state;
  }

  save(): void {
    this.persist();
  }

  getUserRole(userId: string): string | null {
    const roleRow = this.state.user_roles.find((r) => r.user_id === userId);
    return roleRow?.role ?? null;
  }

  hydrateLaptop(raw: DatabaseSchema['products'][number]): LaptopProduct {
    const brand = this.state.brands.find((b) => b.id === raw.brand_id);
    const category = this.state.categories.find((c) => c.id === raw.category_id);
    const inv = this.state.inventory.find((i) => i.item_type === 'product' && i.item_id === raw.id);
    const images = this.state.product_images
      .filter((img) => img.product_id === raw.id)
      .sort((a, b) => a.sort_order - b.sort_order);

    const stockQty = inv?.stock_quantity ?? 0;
    const stockStatus: StockStatus =
      inv?.stock_status ?? (stockQty <= 0 ? 'Out of Stock' : stockQty <= 2 ? 'Low Stock' : 'In Stock');

    return {
      ...raw,
      brand_name: brand?.name ?? 'Refurbished',
      brand_slug: brand?.slug ?? 'other',
      category_name: category?.name ?? 'Business Laptops',
      category_slug: category?.slug ?? 'business-laptops',
      stock_quantity: stockQty,
      stock_status: stockStatus,
      images,
    };
  }

  hydrateAccessory(raw: DatabaseSchema['accessories'][number]): AccessoryProduct {
    const category = this.state.categories.find((c) => c.id === raw.category_id);
    const inv = this.state.inventory.find((i) => i.item_type === 'accessory' && i.item_id === raw.id);
    const images = this.state.accessory_images
      .filter((img) => img.accessory_id === raw.id)
      .sort((a, b) => a.sort_order - b.sort_order);

    const stockQty = inv?.stock_quantity ?? 0;
    const stockStatus: StockStatus =
      inv?.stock_status ?? (stockQty <= 0 ? 'Out of Stock' : stockQty <= 2 ? 'Low Stock' : 'In Stock');

    return {
      ...raw,
      category_name: category?.name ?? 'Other Accessories',
      category_slug: category?.slug ?? 'other-accessories',
      stock_quantity: stockQty,
      stock_status: stockStatus,
      images,
    };
  }

  hydrateRepair(raw: DatabaseSchema['repair_requests'][number]): RepairRequest {
    const images = this.state.repair_request_images.filter((img) => img.repair_request_id === raw.id);
    return {
      ...raw,
      images,
    };
  }

  getPublicLaptops(): LaptopProduct[] {
    return this.state.products
      .filter((p) => p.is_published && !p.is_archived)
      .map((p) => this.hydrateLaptop(p));
  }

  getAllLaptopsAdmin(): LaptopProduct[] {
    return this.state.products.map((p) => this.hydrateLaptop(p));
  }

  getPublicAccessories(): AccessoryProduct[] {
    return this.state.accessories
      .filter((a) => a.is_published && !a.is_archived)
      .map((a) => this.hydrateAccessory(a));
  }

  getAllAccessoriesAdmin(): AccessoryProduct[] {
    return this.state.accessories.map((a) => this.hydrateAccessory(a));
  }

  getPublicCatalogBundle() {
    return {
      laptops: this.getPublicLaptops(),
      accessories: this.getPublicAccessories(),
      brands: this.state.brands.filter((b) => b.is_active).sort((a, b) => a.sort_order - b.sort_order),
      categories: this.state.categories.filter((c) => c.is_active).sort((a, b) => a.sort_order - b.sort_order),
      settings: this.state.site_settings,
      reviews: this.state.reviews.filter((r) => r.is_published),
      banners: this.state.banners.filter((b) => b.is_active).sort((a, b) => a.sort_order - b.sort_order),
    };
  }

  getAdminStats(): AdminDashboardStats {
    const laptops = this.getAllLaptopsAdmin();
    const accessories = this.getAllAccessoriesAdmin();
    const repairs = this.state.repair_requests;
    const uniqueCustomerPhones = new Set([
      ...repairs.map((r) => r.mobile_number),
      ...this.state.contact_messages.map((c) => c.phone),
      ...this.state.rental_interest.map((r) => r.phone),
    ]);

    return {
      totalLaptops: laptops.filter((l) => !l.is_archived).length,
      activeProducts: laptops.filter((l) => l.is_published && !l.is_archived).length,
      totalAccessories: accessories.filter((a) => !a.is_archived).length,
      outOfStockProducts:
        laptops.filter((l) => !l.is_archived && l.stock_status === 'Out of Stock').length +
        accessories.filter((a) => !a.is_archived && a.stock_status === 'Out of Stock').length,
      newRepairEnquiries: repairs.filter((r) => !r.is_archived && r.status === 'New Request').length,
      pendingRepairs: repairs.filter(
        (r) => !r.is_archived && r.status !== 'Completed' && r.status !== 'Cancelled',
      ).length,
      completedRepairs: repairs.filter((r) => r.status === 'Completed').length,
      totalCustomers: uniqueCustomerPhones.size,
      rentalInterestCount: this.state.rental_interest.length,
      unreadMessages: this.state.contact_messages.filter((m) => m.status === 'Unread').length,
    };
  }

  createRepairRequest(input: {
    customer_name: string;
    mobile_number: string;
    laptop_brand: string;
    laptop_model: string;
    repair_type: string;
    problem_description: string;
    preferred_contact_method: 'WhatsApp' | 'Phone Call';
    image_urls?: string[];
  }): RepairRequest {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const seq = 100 + this.state.repair_requests.length + 1;
    const enquiry_code = `BTS-REP-${new Date().getFullYear().toString().slice(-2)}${String(
      new Date().getMonth() + 1,
    ).padStart(2, '0')}-${seq}`;

    const record: DatabaseSchema['repair_requests'][number] = {
      id,
      enquiry_code,
      customer_name: input.customer_name.trim(),
      mobile_number: input.mobile_number.trim(),
      laptop_brand: input.laptop_brand.trim(),
      laptop_model: input.laptop_model.trim(),
      repair_type: input.repair_type.trim(),
      problem_description: input.problem_description.trim(),
      preferred_contact_method: input.preferred_contact_method,
      status: 'New Request',
      internal_notes: '',
      estimated_cost: '',
      is_archived: false,
      created_at: now,
      updated_at: now,
    };

    this.state.repair_requests.unshift(record);
    const images: RepairRequest['images'] = [];
    for (const url of input.image_urls ?? []) {
      if (!url) continue;
      const imgRow = {
        id: crypto.randomUUID(),
        repair_request_id: id,
        url,
        created_at: now,
      };
      this.state.repair_request_images.push(imgRow);
      images.push(imgRow);
    }

    this.logActivity(`New repair enquiry ${enquiry_code} (${record.laptop_brand} ${record.laptop_model})`, 'Customer');
    this.persist();
    return { ...record, images };
  }

  upsertProduct(
    payload: Partial<LaptopProduct> & {
      id?: string;
      image_urls?: string[];
      stock_quantity?: number;
      stock_status?: StockStatus;
    },
    actorEmail: string,
  ): LaptopProduct {
    const now = new Date().toISOString();
    const isNew = !payload.id;
    const id = payload.id || crypto.randomUUID();
    const existingIdx = this.state.products.findIndex((p) => p.id === id);

    const slugBase = (payload.slug || payload.name || 'laptop')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug =
      existingIdx >= 0
        ? payload.slug || this.state.products[existingIdx].slug
        : this.state.products.some((p) => p.slug === slugBase)
          ? `${slugBase}-${id.slice(0, 4)}`
          : slugBase;

    const existing = existingIdx >= 0 ? this.state.products[existingIdx] : undefined;
    const record: DatabaseSchema['products'][number] = {
      id,
      name: payload.name ?? existing?.name ?? 'Untitled Laptop',
      slug,
      brand_id: payload.brand_id ?? existing?.brand_id ?? 'brand-dell',
      category_id: payload.category_id ?? existing?.category_id ?? 'cat-business',
      model: payload.model ?? existing?.model ?? '',
      sku: payload.sku ?? existing?.sku ?? `BTS-LAP-${Math.floor(100 + Math.random() * 900)}`,
      processor: payload.processor ?? existing?.processor ?? '',
      ram: payload.ram ?? existing?.ram ?? '',
      storage: payload.storage ?? existing?.storage ?? '',
      graphics: payload.graphics ?? existing?.graphics ?? 'Integrated Graphics',
      display_size: payload.display_size ?? existing?.display_size ?? '14.0"',
      screen_resolution: payload.screen_resolution ?? existing?.screen_resolution ?? '1920 × 1080 Full HD IPS',
      battery_info: payload.battery_info ?? existing?.battery_info ?? 'Tested 80%+ Battery Health',
      operating_system: payload.operating_system ?? existing?.operating_system ?? 'Windows 11 Pro',
      condition: payload.condition ?? existing?.condition ?? 'Excellent',
      warranty: payload.warranty ?? existing?.warranty ?? '6 Months Store Warranty',
      included_accessories: payload.included_accessories ?? existing?.included_accessories ?? 'Original Power Adapter',
      short_description: payload.short_description ?? existing?.short_description ?? '',
      full_description: payload.full_description ?? existing?.full_description ?? '',
      original_price: Number(payload.original_price ?? existing?.original_price ?? 0),
      selling_price: Number(payload.selling_price ?? existing?.selling_price ?? 0),
      is_featured: payload.is_featured ?? existing?.is_featured ?? false,
      is_best_selling: payload.is_best_selling ?? existing?.is_best_selling ?? false,
      is_latest: payload.is_latest ?? existing?.is_latest ?? true,
      is_published: payload.is_published ?? existing?.is_published ?? true,
      is_archived: payload.is_archived ?? existing?.is_archived ?? false,
      created_at: existing?.created_at ?? now,
      updated_at: now,
    };

    if (existingIdx >= 0) {
      this.state.products[existingIdx] = record;
    } else {
      this.state.products.unshift(record);
    }

    if (Array.isArray(payload.image_urls)) {
      this.state.product_images = this.state.product_images.filter((img) => img.product_id !== id);
      payload.image_urls.forEach((url, index) => {
        if (!url.trim()) return;
        this.state.product_images.push({
          id: crypto.randomUUID(),
          product_id: id,
          url: url.trim(),
          alt_text: `${record.name} view ${index + 1}`,
          is_primary: index === 0,
          sort_order: index + 1,
        });
      });
    }

    const qty = payload.stock_quantity ?? (existingIdx >= 0 ? undefined : 3);
    const invIdx = this.state.inventory.findIndex((i) => i.item_type === 'product' && i.item_id === id);
    const derivedQty = qty !== undefined ? Number(qty) : invIdx >= 0 ? this.state.inventory[invIdx].stock_quantity : 3;
    const derivedStatus: StockStatus =
      payload.stock_status ??
      (derivedQty <= 0 ? 'Out of Stock' : derivedQty <= 2 ? 'Low Stock' : 'In Stock');

    if (invIdx >= 0) {
      this.state.inventory[invIdx] = {
        ...this.state.inventory[invIdx],
        stock_quantity: derivedQty,
        stock_status: derivedStatus,
        updated_at: now,
      };
    } else {
      this.state.inventory.push({
        id: crypto.randomUUID(),
        item_type: 'product',
        item_id: id,
        stock_quantity: derivedQty,
        stock_status: derivedStatus,
        warehouse_note: 'Store Shelf',
        updated_at: now,
      });
    }

    this.logActivity(`${isNew ? 'Added' : 'Updated'} laptop ${record.name} (${record.sku})`, actorEmail);
    this.persist();
    return this.hydrateLaptop(record);
  }

  deleteProduct(id: string, actorEmail: string): boolean {
    const target = this.state.products.find((p) => p.id === id);
    if (!target) return false;
    this.state.products = this.state.products.filter((p) => p.id !== id);
    this.state.product_images = this.state.product_images.filter((img) => img.product_id !== id);
    this.state.inventory = this.state.inventory.filter((i) => !(i.item_type === 'product' && i.item_id === id));
    this.logActivity(`Deleted laptop ${target.name}`, actorEmail);
    this.persist();
    return true;
  }

  upsertAccessory(
    payload: Partial<AccessoryProduct> & {
      id?: string;
      image_urls?: string[];
      stock_quantity?: number;
      stock_status?: StockStatus;
    },
    actorEmail: string,
  ): AccessoryProduct {
    const now = new Date().toISOString();
    const isNew = !payload.id;
    const id = payload.id || crypto.randomUUID();
    const existingIdx = this.state.accessories.findIndex((a) => a.id === id);
    const existing = existingIdx >= 0 ? this.state.accessories[existingIdx] : undefined;

    const slugBase = (payload.slug || payload.name || 'accessory')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug =
      existingIdx >= 0
        ? payload.slug || this.state.accessories[existingIdx].slug
        : this.state.accessories.some((a) => a.slug === slugBase)
          ? `${slugBase}-${id.slice(0, 4)}`
          : slugBase;

    const record: DatabaseSchema['accessories'][number] = {
      id,
      name: payload.name ?? existing?.name ?? 'Untitled Accessory',
      slug,
      brand: payload.brand ?? existing?.brand ?? 'Universal',
      category_id: payload.category_id ?? existing?.category_id ?? 'acc-other',
      sku: payload.sku ?? existing?.sku ?? `BTS-ACC-${Math.floor(100 + Math.random() * 900)}`,
      original_price: Number(payload.original_price ?? existing?.original_price ?? 0),
      selling_price: Number(payload.selling_price ?? existing?.selling_price ?? 0),
      specifications: payload.specifications ?? existing?.specifications ?? {},
      description: payload.description ?? existing?.description ?? '',
      is_published: payload.is_published ?? existing?.is_published ?? true,
      is_archived: payload.is_archived ?? existing?.is_archived ?? false,
      created_at: existing?.created_at ?? now,
      updated_at: now,
    };

    if (existingIdx >= 0) {
      this.state.accessories[existingIdx] = record;
    } else {
      this.state.accessories.unshift(record);
    }

    if (Array.isArray(payload.image_urls)) {
      this.state.accessory_images = this.state.accessory_images.filter((img) => img.accessory_id !== id);
      payload.image_urls.forEach((url, index) => {
        if (!url.trim()) return;
        this.state.accessory_images.push({
          id: crypto.randomUUID(),
          accessory_id: id,
          url: url.trim(),
          alt_text: `${record.name} view ${index + 1}`,
          is_primary: index === 0,
          sort_order: index + 1,
        });
      });
    }

    const qty = payload.stock_quantity ?? (existingIdx >= 0 ? undefined : 5);
    const invIdx = this.state.inventory.findIndex((i) => i.item_type === 'accessory' && i.item_id === id);
    const derivedQty = qty !== undefined ? Number(qty) : invIdx >= 0 ? this.state.inventory[invIdx].stock_quantity : 5;
    const derivedStatus: StockStatus =
      payload.stock_status ??
      (derivedQty <= 0 ? 'Out of Stock' : derivedQty <= 2 ? 'Low Stock' : 'In Stock');

    if (invIdx >= 0) {
      this.state.inventory[invIdx] = {
        ...this.state.inventory[invIdx],
        stock_quantity: derivedQty,
        stock_status: derivedStatus,
        updated_at: now,
      };
    } else {
      this.state.inventory.push({
        id: crypto.randomUUID(),
        item_type: 'accessory',
        item_id: id,
        stock_quantity: derivedQty,
        stock_status: derivedStatus,
        warehouse_note: 'Accessory Shelf',
        updated_at: now,
      });
    }

    this.logActivity(`${isNew ? 'Added' : 'Updated'} accessory ${record.name}`, actorEmail);
    this.persist();
    return this.hydrateAccessory(record);
  }

  deleteAccessory(id: string, actorEmail: string): boolean {
    const target = this.state.accessories.find((a) => a.id === id);
    if (!target) return false;
    this.state.accessories = this.state.accessories.filter((a) => a.id !== id);
    this.state.accessory_images = this.state.accessory_images.filter((img) => img.accessory_id !== id);
    this.state.inventory = this.state.inventory.filter((i) => !(i.item_type === 'accessory' && i.item_id === id));
    this.logActivity(`Deleted accessory ${target.name}`, actorEmail);
    this.persist();
    return true;
  }

  addActivity(action: string, actor: string): void {
    this.logActivity(action, actor);
    this.persist();
  }
}

export const db = new StoreDatabase();
