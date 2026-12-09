import type { AccessoryProduct, LaptopProduct } from '../types/domain';
import { formatINR } from './catalog';

export function normalizeWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits || '919999629747';
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = normalizeWhatsAppDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildLaptopWhatsAppMessage(
  laptop: Pick<LaptopProduct, 'name' | 'brand_name' | 'model' | 'sku' | 'selling_price' | 'condition'>,
  productUrl: string,
): string {
  const lines = [
    'Hello Bharat Tech Solutions!',
    'I am interested in the following laptop:',
    `Product: ${laptop.name}`,
    `Brand: ${laptop.brand_name || 'Refurbished'}`,
    `Model: ${laptop.model}`,
    `Price: ${formatINR(laptop.selling_price)}`,
    `Condition: ${laptop.condition}`,
    `SKU: ${laptop.sku}`,
    `Product Details: ${productUrl}`,
    'Please share its availability and additional details.',
  ];
  return lines.join('\n');
}

export function buildLaptopWhatsAppUrl(
  laptop: Pick<LaptopProduct, 'name' | 'brand_name' | 'model' | 'sku' | 'selling_price' | 'condition'>,
  productUrl: string,
  whatsappNumber = '+919999629747',
): string {
  return buildWhatsAppLink(whatsappNumber, buildLaptopWhatsAppMessage(laptop, productUrl));
}

export function buildAccessoryWhatsAppMessage(
  accessory: Pick<AccessoryProduct, 'name' | 'brand' | 'sku' | 'selling_price'>,
  productUrl: string,
): string {
  const lines = [
    'Hello Bharat Tech Solutions!',
    'I am interested in the following laptop accessory:',
    `Accessory: ${accessory.name}`,
    `Brand: ${accessory.brand}`,
    `Price: ${formatINR(accessory.selling_price)}`,
    `SKU: ${accessory.sku}`,
    `Product Details: ${productUrl}`,
    'Please confirm current stock availability.',
  ];
  return lines.join('\n');
}

export function buildAccessoryWhatsAppUrl(
  accessory: Pick<AccessoryProduct, 'name' | 'brand' | 'sku' | 'selling_price'>,
  productUrl: string,
  whatsappNumber = '+919999629747',
): string {
  return buildWhatsAppLink(whatsappNumber, buildAccessoryWhatsAppMessage(accessory, productUrl));
}

export function buildRepairWhatsAppMessage(enquiry: {
  enquiry_code: string;
  customer_name: string;
  mobile_number: string;
  laptop_brand: string;
  laptop_model: string;
  repair_type: string;
  problem_description: string;
  preferred_contact_method: string;
}): string {
  const lines = [
    'Hello Bharat Tech Solutions!',
    'I have submitted a laptop repair enquiry:',
    `Enquiry ID: ${enquiry.enquiry_code}`,
    `Name: ${enquiry.customer_name}`,
    `Mobile: ${enquiry.mobile_number}`,
    `Laptop: ${enquiry.laptop_brand} ${enquiry.laptop_model}`,
    `Repair Service: ${enquiry.repair_type}`,
    `Issue Summary: ${enquiry.problem_description}`,
    `Preferred Contact: ${enquiry.preferred_contact_method}`,
    'Please share inspection timings and an initial estimate.',
  ];
  return lines.join('\n');
}

export function buildRepairWhatsAppUrl(
  enquiry: {
    enquiry_code: string;
    customer_name: string;
    mobile_number: string;
    laptop_brand: string;
    laptop_model: string;
    repair_type: string;
    problem_description: string;
    preferred_contact_method: string;
  },
  whatsappNumber = '+919999629747',
): string {
  return buildWhatsAppLink(whatsappNumber, buildRepairWhatsAppMessage(enquiry));
}

export function buildGeneralWhatsAppUrl(
  whatsappNumber = '+919999629747',
  customMessage = 'Hello Bharat Tech Solutions! I would like to enquire about your refurbished laptops, accessories, or repair services.',
): string {
  return buildWhatsAppLink(whatsappNumber, customMessage);
}
