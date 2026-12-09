export type ConditionGrade = 'Like New' | 'Excellent' | 'Good' | 'Fair';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type RepairStatus =
  | 'New Request'
  | 'Contacted'
  | 'Inspection Pending'
  | 'Estimate Shared'
  | 'Repair In Progress'
  | 'Completed'
  | 'Cancelled';

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: 'laptop' | 'accessory';
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
}

export interface LaptopProduct {
  id: string;
  name: string;
  slug: string;
  brand_id: string;
  brand_name?: string;
  brand_slug?: string;
  category_id: string;
  category_name?: string;
  category_slug?: string;
  model: string;
  sku: string;
  processor: string;
  ram: string;
  storage: string;
  graphics: string;
  display_size: string;
  screen_resolution: string;
  battery_info: string;
  operating_system: string;
  condition: ConditionGrade;
  warranty: string;
  included_accessories: string;
  short_description: string;
  full_description: string;
  original_price: number;
  selling_price: number;
  is_featured: boolean;
  is_best_selling: boolean;
  is_latest: boolean;
  is_published: boolean;
  is_archived: boolean;
  stock_quantity: number;
  stock_status: StockStatus;
  images: ProductImage[];
  created_at: string;
  updated_at: string;
}

export interface AccessoryImage {
  id: string;
  accessory_id: string;
  url: string;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
}

export interface AccessoryProduct {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category_id: string;
  category_name?: string;
  category_slug?: string;
  sku: string;
  original_price: number;
  selling_price: number;
  specifications: Record<string, string>;
  description: string;
  is_published: boolean;
  is_archived: boolean;
  stock_quantity: number;
  stock_status: StockStatus;
  images: AccessoryImage[];
  created_at: string;
  updated_at: string;
}

export interface RepairRequestImage {
  id: string;
  repair_request_id: string;
  url: string;
  created_at: string;
}

export interface RepairRequest {
  id: string;
  enquiry_code: string;
  customer_name: string;
  mobile_number: string;
  laptop_brand: string;
  laptop_model: string;
  repair_type: string;
  problem_description: string;
  preferred_contact_method: 'WhatsApp' | 'Phone Call';
  status: RepairStatus;
  internal_notes: string;
  estimated_cost: string;
  is_archived: boolean;
  images: RepairRequestImage[];
  created_at: string;
  updated_at: string;
}

export interface RentalInterest {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  customer_type: 'Student' | 'Business' | 'Individual';
  laptop_preference: string;
  duration_months: string;
  notes: string;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'Unread' | 'Replied' | 'Archived';
  created_at: string;
}

export interface ReviewItem {
  id: string;
  customer_name: string;
  role_or_org: string;
  rating: number;
  before_context: string;
  outcome_quote: string;
  is_published: boolean;
  created_at: string;
}

export interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  cta_label: string;
  cta_href: string;
  placement: string;
  is_active: boolean;
  sort_order: number;
}

export interface PublicCatalogBundle {
  laptops: LaptopProduct[];
  accessories: AccessoryProduct[];
  brands: Brand[];
  categories: Category[];
  settings: SiteSettings;
  reviews: ReviewItem[];
  banners: BannerItem[];
}

export interface DayHours {
  open: string; // "11:00" 24h
  close: string; // "19:00" 24h
  closed: boolean;
  label: string; // "11:00 AM – 7:00 PM"
}

export type BusinessHoursMap = Record<
  'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday',
  DayHours
>;

export interface SiteSettings {
  id: string;
  business_name: string;
  phone: string;
  whatsapp_number: string;
  address: string;
  directions_url: string;
  maps_embed_query: string;
  hero_headline: string;
  hero_subheadline: string;
  warranty_summary: string;
  rental_coming_soon_enabled: boolean;
  rental_headline: string;
  rental_subheading: string;
  footer_tagline: string;
  social_links: {
    instagram: string;
    facebook: string;
    linkedin: string;
    youtube: string;
  };
  business_hours: BusinessHoursMap;
  faqs: Array<{ question: string; answer: string }>;
  policies: {
    privacy_policy: string;
    terms_and_conditions: string;
    warranty_policy: string;
    return_and_refund_policy: string;
    shipping_policy: string;
  };
  updated_at: string;
}

export interface AdminDashboardStats {
  totalLaptops: number;
  activeProducts: number;
  totalAccessories: number;
  outOfStockProducts: number;
  newRepairEnquiries: number;
  pendingRepairs: number;
  completedRepairs: number;
  totalCustomers: number;
  rentalInterestCount: number;
  unreadMessages: number;
}
