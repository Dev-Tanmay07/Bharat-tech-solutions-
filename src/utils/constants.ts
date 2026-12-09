import type { BusinessHoursMap, ConditionGrade } from '../types/domain';

export const DEFAULT_BUSINESS_HOURS: BusinessHoursMap = {
  Monday: { open: '11:00', close: '19:00', closed: false, label: '11:00 AM – 7:00 PM' },
  Tuesday: { open: '11:00', close: '19:00', closed: false, label: '11:00 AM – 7:00 PM' },
  Wednesday: { open: '11:00', close: '19:00', closed: false, label: '11:00 AM – 7:00 PM' },
  Thursday: { open: '11:00', close: '19:00', closed: false, label: '11:00 AM – 7:00 PM' },
  Friday: { open: '11:00', close: '19:00', closed: false, label: '11:00 AM – 7:00 PM' },
  Saturday: { open: '11:00', close: '19:00', closed: false, label: '11:00 AM – 7:00 PM' },
  Sunday: { open: '11:00', close: '19:00', closed: true, label: 'CLOSED' },
};

export const REPAIR_SERVICES = [
  'Laptop Screen Replacement',
  'Keyboard Replacement',
  'Battery Replacement',
  'Charging Port Repair',
  'Motherboard Repair',
  'Laptop Not Turning On',
  'Laptop Overheating',
  'Fan and Cooling Repair',
  'RAM Upgrade',
  'SSD Upgrade',
  'Windows Installation',
  'Software and Driver Issues',
  'Virus and Malware Removal',
  'Data Recovery Enquiry',
  'Hinge and Body Repair',
  'Speaker and Audio Issues',
  'Wi-Fi and Connectivity Issues',
  'Other Issues',
] as const;

export const REPAIR_STATUSES = [
  'New Request',
  'Contacted',
  'Inspection Pending',
  'Estimate Shared',
  'Repair In Progress',
  'Completed',
  'Cancelled',
] as const;

export const CONDITION_DESCRIPTIONS: Record<ConditionGrade, { summary: string; cosmetic: string; testing: string }> = {
  'Like New': {
    summary: 'Virtually indistinguishable from new with minimal to zero signs of prior handling.',
    cosmetic: 'Pristine display panel, palmrest, and outer chassis with no visible scratches or dents.',
    testing: 'Full 24-point hardware, thermal, port, and battery health verification passed.',
  },
  Excellent: {
    summary: 'Exceptionally clean enterprise-grade hardware with only faint micro-wear under close inspection.',
    cosmetic: 'Zero screen blemishes; minor hairline marks on outer lid or base only.',
    testing: 'Full 24-point hardware, thermal, port, and battery health verification passed.',
  },
  Good: {
    summary: 'Reliable everyday performance with light, honest cosmetic wear from previous business use.',
    cosmetic: 'Clean display with light scuffing on outer edges or palmrest.',
    testing: 'Full 24-point hardware, thermal, port, and battery health verification passed.',
  },
  Fair: {
    summary: 'Budget-friendly tested hardware with noticeable cosmetic marks, priced accordingly.',
    cosmetic: 'Visible surface wear or minor chassis blemishes; display and keyboard 100% functional.',
    testing: 'Full 24-point hardware, thermal, port, and battery health verification passed.',
  },
};

export const OFFICIAL_DIRECTIONS_URL =
  'https://www.google.com/maps/search/?api=1&query=Ground%20Floor%2C%20B-1East%2C%20Block%20B%2C%20East%20Vinod%20Nagar%2C%20New%20Delhi%2C%20Delhi%2C%20110091';

export const OFFICIAL_WHATSAPP_NUMBER = '+919999629747';
export const OFFICIAL_PHONE_DISPLAY = '+91 99996 29747';
export const OFFICIAL_ADDRESS =
  'Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi, 110091, India.';
