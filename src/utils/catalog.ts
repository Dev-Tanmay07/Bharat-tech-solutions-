import type { ConditionGrade, LaptopProduct } from '../types/domain';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function calculateDiscountPercent(originalPrice: number, sellingPrice: number): number {
  if (!Number.isFinite(originalPrice) || originalPrice <= 0) return 0;
  if (!Number.isFinite(sellingPrice) || sellingPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

export interface LaptopFilterState {
  search: string;
  brandSlug: string;
  categorySlug: string;
  minPrice: number | null;
  maxPrice: number | null;
  processor: string;
  ram: string;
  storage: string;
  graphics: string;
  displaySize: string;
  condition: ConditionGrade | '';
  warranty: string;
  availability: '' | 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export type LaptopSortOption =
  | 'featured'
  | 'best-selling'
  | 'newest'
  | 'price-asc'
  | 'price-desc';

export const EMPTY_LAPTOP_FILTERS: LaptopFilterState = {
  search: '',
  brandSlug: '',
  categorySlug: '',
  minPrice: null,
  maxPrice: null,
  processor: '',
  ram: '',
  storage: '',
  graphics: '',
  displaySize: '',
  condition: '',
  warranty: '',
  availability: '',
};

export function filterAndSortLaptops(
  laptops: LaptopProduct[],
  filters: LaptopFilterState,
  sortBy: LaptopSortOption,
): LaptopProduct[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = laptops.filter((item) => {
    if (filters.brandSlug && item.brand_slug !== filters.brandSlug) return false;
    if (filters.categorySlug && item.category_slug !== filters.categorySlug) return false;
    if (filters.minPrice !== null && item.selling_price < filters.minPrice) return false;
    if (filters.maxPrice !== null && item.selling_price > filters.maxPrice) return false;
    if (filters.processor && !item.processor.toLowerCase().includes(filters.processor.toLowerCase())) {
      return false;
    }
    if (filters.ram && item.ram !== filters.ram) return false;
    if (filters.storage && item.storage !== filters.storage) return false;
    if (filters.graphics && !item.graphics.toLowerCase().includes(filters.graphics.toLowerCase())) {
      return false;
    }
    if (filters.displaySize && !item.display_size.includes(filters.displaySize)) return false;
    if (filters.condition && item.condition !== filters.condition) return false;
    if (filters.warranty && item.warranty !== filters.warranty) return false;
    if (filters.availability && item.stock_status !== filters.availability) return false;

    if (query) {
      const haystack = [
        item.name,
        item.brand_name || '',
        item.model,
        item.sku,
        item.processor,
        item.ram,
        item.storage,
        item.graphics,
        item.category_name || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.selling_price - b.selling_price;
      case 'price-desc':
        return b.selling_price - a.selling_price;
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'best-selling':
        if (a.is_best_selling !== b.is_best_selling) return a.is_best_selling ? -1 : 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'featured':
      default:
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  return sorted;
}

export function validateMobileNumber(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateRepairForm(input: {
  customer_name: string;
  mobile_number: string;
  laptop_brand: string;
  laptop_model: string;
  repair_type: string;
  problem_description: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.customer_name.trim() || input.customer_name.trim().length < 2) {
    errors.customer_name = 'Please enter your full name.';
  }
  if (!validateMobileNumber(input.mobile_number)) {
    errors.mobile_number = 'Please enter a valid 10-digit mobile number.';
  }
  if (!input.laptop_brand.trim()) {
    errors.laptop_brand = 'Please select or enter your laptop brand.';
  }
  if (!input.laptop_model.trim()) {
    errors.laptop_model = 'Please enter your laptop model.';
  }
  if (!input.repair_type.trim()) {
    errors.repair_type = 'Please select a repair or upgrade type.';
  }
  if (!input.problem_description.trim() || input.problem_description.trim().length < 10) {
    errors.problem_description = 'Please describe the issue (at least 10 characters).';
  }
  return errors;
}

export function validateContactForm(input: {
  full_name: string;
  phone: string;
  email: string;
  message: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.full_name.trim() || input.full_name.trim().length < 2) {
    errors.full_name = 'Please enter your name.';
  }
  if (!validateMobileNumber(input.phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.message.trim() || input.message.trim().length < 8) {
    errors.message = 'Please enter your message (at least 8 characters).';
  }
  return errors;
}

export function validateRentalInterestForm(input: {
  full_name: string;
  phone: string;
  email: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.full_name.trim() || input.full_name.trim().length < 2) {
    errors.full_name = 'Please enter your full name.';
  }
  if (!validateMobileNumber(input.phone)) {
    errors.phone = 'Please enter a valid 10-digit mobile number.';
  }
  if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  return errors;
}
