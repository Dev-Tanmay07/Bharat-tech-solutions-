import type { PublicCatalogBundle } from '../types/domain';

export const mockCatalogData: PublicCatalogBundle = {
  "laptops": [
    {
      "id": "prod-asus-tuf-f15",
      "ram": "16 GB DDR4",
      "sku": "BTS-LAP-006",
      "name": "ASUS TUF Gaming F15 RTX 3050",
      "slug": "asus-tuf-gaming-f15-rtx3050",
      "model": "FX506HC",
      "storage": "512 GB NVMe SSD",
      "brand_id": "brand-asus",
      "graphics": "NVIDIA GeForce RTX 3050 (4 GB GDDR6)",
      "warranty": "3 Months Store Warranty",
      "condition": "Good",
      "is_latest": false,
      "processor": "Intel Core i5-11400H (6-Core)",
      "created_at": "2026-10-25T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "cat-gaming",
      "is_archived": false,
      "is_featured": false,
      "battery_info": "48Wh · Verified 84%+ Health",
      "display_size": "15.6\"",
      "is_published": true,
      "selling_price": 41900,
      "original_price": 78990,
      "is_best_selling": true,
      "full_description": "Serviced with fresh cooling fan cleaning and high-conductivity thermal paste for consistent 1080p gaming and video rendering.",
      "operating_system": "Windows 11 Home (Licensed)",
      "screen_resolution": "1920 × 1080 144Hz Adaptive-Sync IPS",
      "short_description": "144Hz high-refresh display paired with RTX 3050 graphics and dual-fan dust-cleaned cooling.",
      "included_accessories": "Original ASUS 180W Power Adapter",
      "brand_name": "ASUS",
      "brand_slug": "asus",
      "category_name": "Gaming Laptops",
      "category_slug": "gaming-laptops",
      "stock_quantity": 3,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "pimg-6a",
          "url": "/src/assets/images/laptop_workstation_dark_1794677096388.jpg",
          "alt_text": "ASUS TUF Gaming F15 dark chassis",
          "is_primary": true,
          "product_id": "prod-asus-tuf-f15",
          "sort_order": 1
        }
      ]
    },
    {
      "id": "prod-tp-t490",
      "ram": "16 GB DDR4",
      "sku": "BTS-LAP-007",
      "name": "Lenovo ThinkPad T490 Value Edition",
      "slug": "lenovo-thinkpad-t490",
      "model": "ThinkPad T490",
      "storage": "256 GB NVMe SSD",
      "brand_id": "brand-lenovo",
      "graphics": "Intel UHD Graphics 620",
      "warranty": "3 Months Store Warranty",
      "condition": "Good",
      "is_latest": false,
      "processor": "Intel Core i5-8365U (8th Gen)",
      "created_at": "2026-10-15T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "cat-budget",
      "is_archived": false,
      "is_featured": false,
      "battery_info": "50Wh · Verified 82%+ Health (Up to 5 hrs)",
      "display_size": "14.0\"",
      "is_published": true,
      "selling_price": 21500,
      "original_price": 74000,
      "is_best_selling": true,
      "full_description": "A proven enterprise workhorse inspected for keyboard travel, display clarity, and battery stability—offering remarkable reliability under ₹22,000.",
      "operating_system": "Windows 11 Pro (Licensed)",
      "screen_resolution": "1920 × 1080 Full HD IPS",
      "short_description": "Dependable, budget-conscious ThinkPad ideal for Tally, office administration, and student coding.",
      "included_accessories": "Original Lenovo 65W USB-C Charger",
      "brand_name": "Lenovo",
      "brand_slug": "lenovo",
      "category_name": "Budget Laptops",
      "category_slug": "budget-laptops",
      "stock_quantity": 6,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "pimg-7a",
          "url": "/src/assets/images/laptop_business_pro_1794677096297.jpg",
          "alt_text": "Lenovo ThinkPad T490 front open angle",
          "is_primary": true,
          "product_id": "prod-tp-t490",
          "sort_order": 1
        }
      ]
    },
    {
      "id": "prod-acer-swift3",
      "ram": "8 GB LPDDR4x",
      "sku": "BTS-LAP-008",
      "name": "Acer Swift 3 Thin & Light",
      "slug": "acer-swift-3-ryzen-5",
      "model": "SF314-43",
      "storage": "512 GB NVMe SSD",
      "brand_id": "brand-acer",
      "graphics": "AMD Radeon Graphics",
      "warranty": "3 Months Store Warranty",
      "condition": "Excellent",
      "is_latest": true,
      "processor": "AMD Ryzen 5 5500U (6-Core)",
      "created_at": "2026-11-11T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "cat-student",
      "is_archived": false,
      "is_featured": false,
      "battery_info": "48Wh · Verified 85%+ Health (Up to 6.5 hrs)",
      "display_size": "14.0\"",
      "is_published": true,
      "selling_price": 24900,
      "original_price": 62999,
      "is_best_selling": false,
      "full_description": "Clean silver aluminum chassis with fast NVMe boot times, backlit keyboard, and verified Wi-Fi 6 connectivity.",
      "operating_system": "Windows 11 Home (Licensed)",
      "screen_resolution": "1920 × 1080 Full HD IPS",
      "short_description": "Slim 1.2 kg brushed-metal student ultrabook powered by 6-core Ryzen 5 efficiency.",
      "included_accessories": "Original Acer 65W Power Adapter",
      "brand_name": "Acer",
      "brand_slug": "acer",
      "category_name": "Student Laptops",
      "category_slug": "student-laptops",
      "stock_quantity": 3,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "pimg-8a",
          "url": "/src/assets/images/laptop_ultrabook_silver_1794677097010.jpg",
          "alt_text": "Acer Swift 3 silver ultrabook studio shot",
          "is_primary": true,
          "product_id": "prod-acer-swift3",
          "sort_order": 1
        }
      ]
    }
  ],
  "accessories": [
    {
      "id": "acc-gan-65",
      "sku": "BTS-ACC-001",
      "name": "65W USB-C PD GaN Fast Laptop Charger",
      "slug": "65w-usbc-pd-gan-charger",
      "brand": "Anker / Universal PD",
      "created_at": "2026-10-10T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "acc-chargers",
      "description": "Compact Gallium Nitride power adapter delivering stable 65W fast charging for modern USB-C laptops with surge protection.",
      "is_archived": false,
      "is_published": true,
      "selling_price": 1899,
      "original_price": 3499,
      "specifications": {
        "Cable": "Included 1.8m Braided Type-C",
        "Output": "65W USB-C Power Delivery 3.0",
        "Safety": "Over-voltage & Thermal Protection",
        "Compatibility": "Dell, Lenovo, HP, MacBook, ASUS"
      },
      "category_name": "Laptop Chargers",
      "category_slug": "laptop-chargers",
      "stock_quantity": 12,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "aimg-1",
          "url": "/src/assets/images/accessories_studio_set_1794677097601.jpg",
          "alt_text": "65W USB-C PD GaN Fast Charger studio flat-lay",
          "is_primary": true,
          "sort_order": 1,
          "accessory_id": "acc-gan-65"
        }
      ]
    },
    {
      "id": "acc-hub-7in1",
      "sku": "BTS-ACC-002",
      "name": "7-in-1 Aluminum USB-C Multiport Hub",
      "slug": "7-in-1-aluminum-usbc-hub",
      "brand": "Satechi / ProDock",
      "created_at": "2026-10-14T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "acc-hubs",
      "description": "Precision-milled aluminum USB-C dock adding instant HDMI, high-speed USB-A ports, SD reader, and 100W pass-through charging.",
      "is_archived": false,
      "is_published": true,
      "selling_price": 2250,
      "original_price": 3999,
      "specifications": {
        "Ports": "2× USB 3.0, SD/TF Card, 100W PD Pass-through",
        "Video": "4K @ 60Hz HDMI",
        "Enclosure": "Space Grey Anodized Aluminum"
      },
      "category_name": "USB Hubs",
      "category_slug": "usb-hubs",
      "stock_quantity": 8,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "aimg-2",
          "url": "/src/assets/images/accessories_studio_set_1794677097601.jpg",
          "alt_text": "7-in-1 Aluminum USB-C Hub studio flat-lay",
          "is_primary": true,
          "sort_order": 1,
          "accessory_id": "acc-hub-7in1"
        }
      ]
    },
    {
      "id": "acc-mouse-mx",
      "sku": "BTS-ACC-003",
      "name": "Ergonomic Multi-Device Wireless Mouse",
      "slug": "ergonomic-multi-device-wireless-mouse",
      "brand": "Logitech",
      "created_at": "2026-10-18T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "acc-wireless-mouse",
      "description": "Sculpted ergonomic wireless mouse with silent electromagnetic scroll wheel and seamless 3-device switching.",
      "is_archived": false,
      "is_published": true,
      "selling_price": 2950,
      "original_price": 4995,
      "specifications": {
        "Sensor": "4000 DPI Darkfield Tracking",
        "Battery": "USB-C Rechargeable (Up to 70 Days)",
        "Connectivity": "Bluetooth Low Energy + USB Receiver"
      },
      "category_name": "Wireless Mouse",
      "category_slug": "wireless-mouse",
      "stock_quantity": 6,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "aimg-3",
          "url": "/src/assets/images/accessories_studio_set_1794677097601.jpg",
          "alt_text": "Ergonomic Multi-Device Wireless Mouse",
          "is_primary": true,
          "sort_order": 1,
          "accessory_id": "acc-mouse-mx"
        }
      ]
    },
    {
      "id": "acc-ssd-1tb",
      "sku": "BTS-ACC-004",
      "name": "1 TB PCIe Gen4 NVMe M.2 Internal SSD",
      "slug": "1tb-pcie-gen4-nvme-ssd",
      "brand": "Crucial / WD",
      "created_at": "2026-10-22T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "acc-ssds",
      "description": "High-endurance NVMe solid-state drive for instant Windows boot times and heavy project storage. Free installation available in-store.",
      "is_archived": false,
      "is_published": true,
      "selling_price": 5490,
      "original_price": 8900,
      "specifications": {
        "Capacity": "1 TB (M.2 2280)",
        "Interface": "PCIe Gen4 x4 NVMe",
        "ReadSpeed": "Up to 5000 MB/s",
        "Installation": "Free fitment at East Vinod Nagar store"
      },
      "category_name": "SSDs",
      "category_slug": "ssds",
      "stock_quantity": 9,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "aimg-4",
          "url": "/src/assets/images/repair_precision_lab_1794677098474.jpg",
          "alt_text": "1 TB NVMe M.2 SSD upgrade component",
          "is_primary": true,
          "sort_order": 1,
          "accessory_id": "acc-ssd-1tb"
        }
      ]
    },
    {
      "id": "acc-ram-16gb",
      "sku": "BTS-ACC-005",
      "name": "16 GB DDR4 3200MHz Laptop SODIMM RAM",
      "slug": "16gb-ddr4-3200-sodimm-ram",
      "brand": "Crucial / Samsung",
      "created_at": "2026-10-25T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "acc-ram",
      "description": "Tested dual-rank DDR4 laptop memory module to eliminate multitasking bottlenecks across Chrome, Excel, and developer IDEs.",
      "is_archived": false,
      "is_published": true,
      "selling_price": 2650,
      "original_price": 4200,
      "specifications": {
        "Speed": "3200 MT/s DDR4",
        "Capacity": "16 GB Single Stick",
        "FormFactor": "260-Pin SODIMM Laptop Memory"
      },
      "category_name": "RAM",
      "category_slug": "ram",
      "stock_quantity": 10,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "aimg-5",
          "url": "/src/assets/images/repair_precision_lab_1794677098474.jpg",
          "alt_text": "16 GB DDR4 SODIMM laptop RAM upgrade",
          "is_primary": true,
          "sort_order": 1,
          "accessory_id": "acc-ram-16gb"
        }
      ]
    },
    {
      "id": "acc-stand-alu",
      "sku": "BTS-ACC-006",
      "name": "Foldable Anodized Aluminum Laptop Stand",
      "slug": "foldable-aluminum-laptop-stand",
      "brand": "Bharat Tech Essentials",
      "created_at": "2026-10-28T10:00:00.000Z",
      "updated_at": "2026-11-14T19:21:15.571Z",
      "category_id": "acc-stands",
      "description": "Sturdy open-bridge ergonomic riser that improves posture and increases under-chassis airflow during sustained workloads.",
      "is_archived": false,
      "is_published": true,
      "selling_price": 1150,
      "original_price": 1999,
      "specifications": {
        "Angles": "6-Level Height Adjustment",
        "Material": "CNC Brushed Aluminum Alloy",
        "Compatibility": "11\" to 16\" Laptops"
      },
      "category_name": "Laptop Stands",
      "category_slug": "laptop-stands",
      "stock_quantity": 7,
      "stock_status": "In Stock",
      "images": [
        {
          "id": "aimg-6",
          "url": "/src/assets/images/rental_workspace_hero_1794677097574.jpg",
          "alt_text": "Foldable Aluminum Laptop Stand desk setup",
          "is_primary": true,
          "sort_order": 1,
          "accessory_id": "acc-stand-alu"
        }
      ]
    }
  ],
  "brands": [
    {
      "id": "brand-dell",
      "name": "Dell",
      "slug": "dell",
      "is_active": true,
      "sort_order": 1,
      "description": "Enterprise Latitude, Precision, and XPS systems."
    },
    {
      "id": "brand-lenovo",
      "name": "Lenovo",
      "slug": "lenovo",
      "is_active": true,
      "sort_order": 2,
      "description": "ThinkPad X, T, and IdeaPad workstations."
    },
    {
      "id": "brand-hp",
      "name": "HP",
      "slug": "hp",
      "is_active": true,
      "sort_order": 3,
      "description": "EliteBook, ProBook, and ZBook series."
    },
    {
      "id": "brand-apple",
      "name": "Apple",
      "slug": "apple",
      "is_active": true,
      "sort_order": 4,
      "description": "Quality-checked MacBook Air and MacBook Pro laptops."
    },
    {
      "id": "brand-asus",
      "name": "ASUS",
      "slug": "asus",
      "is_active": true,
      "sort_order": 5,
      "description": "ZenBook, ExpertBook, and ROG performance laptops."
    },
    {
      "id": "brand-acer",
      "name": "Acer",
      "slug": "acer",
      "is_active": true,
      "sort_order": 6,
      "description": "Swift, Aspire, and Nitro everyday systems."
    }
  ],
  "categories": [
    {
      "id": "cat-business",
      "name": "Business Laptops",
      "slug": "business-laptops",
      "type": "laptop",
      "is_active": true,
      "sort_order": 1,
      "description": "Enterprise-grade durability, TPM security, and matte FHD panels."
    },
    {
      "id": "acc-chargers",
      "name": "Laptop Chargers",
      "slug": "laptop-chargers",
      "type": "accessory",
      "is_active": true,
      "sort_order": 1,
      "description": "Original and GaN USB-C / pin adapters."
    },
    {
      "id": "cat-student",
      "name": "Student Laptops",
      "slug": "student-laptops",
      "type": "laptop",
      "is_active": true,
      "sort_order": 2,
      "description": "Lightweight, long-battery laptops built for study and coding."
    },
    {
      "id": "acc-batteries",
      "name": "Laptop Batteries",
      "slug": "laptop-batteries",
      "type": "accessory",
      "is_active": true,
      "sort_order": 2,
      "description": "Tested OEM replacement batteries."
    },
    {
      "id": "cat-office",
      "name": "Office Laptops",
      "slug": "office-laptops",
      "type": "laptop",
      "is_active": true,
      "sort_order": 3,
      "description": "Fast SSD-equipped systems for spreadsheets, accounts, and multitasking."
    },
    {
      "id": "acc-wireless-mouse",
      "name": "Wireless Mouse",
      "slug": "wireless-mouse",
      "type": "accessory",
      "is_active": true,
      "sort_order": 3,
      "description": "Ergonomic Bluetooth and 2.4GHz mice."
    },
    {
      "id": "cat-gaming",
      "name": "Gaming Laptops",
      "slug": "gaming-laptops",
      "type": "laptop",
      "is_active": true,
      "sort_order": 4,
      "description": "Dedicated GPU laptops tuned for high-refresh gaming and rendering."
    },
    {
      "id": "acc-wired-mouse",
      "name": "Wired Mouse",
      "slug": "wired-mouse",
      "type": "accessory",
      "is_active": true,
      "sort_order": 4,
      "description": "Precision optical USB mice."
    },
    {
      "id": "cat-professional",
      "name": "Professional Laptops",
      "slug": "professional-laptops",
      "type": "laptop",
      "is_active": true,
      "sort_order": 5,
      "description": "Mobile workstations and creator systems for CAD, editing, and AI."
    },
    {
      "id": "acc-keyboards",
      "name": "Keyboards",
      "slug": "keyboards",
      "type": "accessory",
      "is_active": true,
      "sort_order": 5,
      "description": "Wireless, mechanical, and replacement keyboards."
    },
    {
      "id": "cat-budget",
      "name": "Budget Laptops",
      "slug": "budget-laptops",
      "type": "laptop",
      "is_active": true,
      "sort_order": 6,
      "description": "Value-tested everyday laptops under ₹25,000."
    },
    {
      "id": "acc-bags",
      "name": "Laptop Bags",
      "slug": "laptop-bags",
      "type": "accessory",
      "is_active": true,
      "sort_order": 6,
      "description": "Padded commuter backpacks and briefcases."
    },
    {
      "id": "acc-sleeves",
      "name": "Laptop Sleeves",
      "slug": "laptop-sleeves",
      "type": "accessory",
      "is_active": true,
      "sort_order": 7,
      "description": "Slim protective sleeves for 13\" to 16\" laptops."
    },
    {
      "id": "acc-cooling",
      "name": "Cooling Pads",
      "slug": "cooling-pads",
      "type": "accessory",
      "is_active": true,
      "sort_order": 8,
      "description": "Quiet dual-fan laptop cooling bases."
    },
    {
      "id": "acc-ssds",
      "name": "SSDs",
      "slug": "ssds",
      "type": "accessory",
      "is_active": true,
      "sort_order": 9,
      "description": "NVMe PCIe and SATA solid-state drives."
    },
    {
      "id": "acc-ram",
      "name": "RAM",
      "slug": "ram",
      "type": "accessory",
      "is_active": true,
      "sort_order": 10,
      "description": "DDR4 and DDR5 SODIMM laptop memory modules."
    },
    {
      "id": "acc-hubs",
      "name": "USB Hubs",
      "slug": "usb-hubs",
      "type": "accessory",
      "is_active": true,
      "sort_order": 11,
      "description": "Multi-port USB-C hubs with HDMI, Ethernet, and PD."
    },
    {
      "id": "acc-adapters",
      "name": "Adapters",
      "slug": "adapters",
      "type": "accessory",
      "is_active": true,
      "sort_order": 12,
      "description": "DisplayPort, VGA, LAN, and USB-C adapters."
    },
    {
      "id": "acc-hdmi",
      "name": "HDMI Cables",
      "slug": "hdmi-cables",
      "type": "accessory",
      "is_active": true,
      "sort_order": 13,
      "description": "High-speed 4K braided HDMI cables."
    },
    {
      "id": "acc-stands",
      "name": "Laptop Stands",
      "slug": "laptop-stands",
      "type": "accessory",
      "is_active": true,
      "sort_order": 14,
      "description": "Machined aluminum ergonomic desk risers."
    },
    {
      "id": "acc-headphones",
      "name": "Headphones",
      "slug": "headphones",
      "type": "accessory",
      "is_active": true,
      "sort_order": 15,
      "description": "Clear-mic headsets for meetings and study."
    },
    {
      "id": "acc-other",
      "name": "Other Accessories",
      "slug": "other-accessories",
      "type": "accessory",
      "is_active": true,
      "sort_order": 16,
      "description": "Cleaning kits, thermal paste, and webcams."
    }
  ],
  "settings": {
    "id": "default-settings",
    "faqs": [
      {
        "answer": "Every laptop goes through a 24-point physical and diagnostic checklist covering CPU stress temperatures, RAM stability, NVMe SSD SMART health, battery wear percentage, display dead-pixel inspection, keyboard/trackpad response, webcam, speakers, and every USB/HDMI/charging port.",
        "question": "How does Bharat Tech Solutions test refurbished laptops before sale?"
      },
      {
        "answer": "Yes. You can message us on WhatsApp (+91 99996 29747) to confirm live stock and visit our East Vinod Nagar, New Delhi store between 11:00 AM and 7:00 PM (Monday to Saturday) to test the exact unit yourself.",
        "question": "Can I inspect a laptop in person before confirming on WhatsApp?"
      },
      {
        "answer": "No. We believe refurbished hardware and repair diagnostics deserve direct verification. All enquiries happen personally via WhatsApp or phone so you receive accurate unit photos, serial details, and honest availability before deciding.",
        "question": "Do you sell online or offer home checkout on the website?"
      },
      {
        "answer": "Our store warranty (3 or 6 months as listed on each product) covers internal hardware defects including motherboard, processor, RAM, SSD, and display controller failures under normal use. Physical impact, liquid damage, and unauthorized tampering are excluded.",
        "question": "What does the store warranty cover?"
      },
      {
        "answer": "RAM upgrades, SSD upgrades, battery replacements, and standard screen replacements are often completed the same day when parts are in stock. Motherboard and hinge diagnostics typically take 24 to 72 hours after estimate approval.",
        "question": "How long do laptop repairs and SSD/RAM upgrades take?"
      }
    ],
    "phone": "+91 99996 29747",
    "address": "Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi, 110091, India.",
    "policies": {
      "privacy_policy": "Bharat Tech Solutions respects your privacy. Information submitted through our Repair Enquiry, Rental Interest, or Contact forms (including your name, phone number, email address, laptop model, and optional photos) is used solely to respond to your enquiry, prepare diagnostic estimates, and coordinate service at our East Vinod Nagar, New Delhi store. We never sell or rent customer contact information to third parties. For data removal or record updates, contact us at +91 99996 29747.",
      "shipping_policy": "Bharat Tech Solutions primarily serves customers through direct store pickup and in-person inspection at Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi, 110091. Local Delhi NCR courier or technician-assisted delivery may be arranged directly via WhatsApp (+91 99996 29747) depending on device value and location.",
      "warranty_policy": "Each refurbished laptop sold by Bharat Tech Solutions carries the specific store warranty duration stated on its product page and invoice (typically 3 Months or 6 Months). Warranty covers functional hardware failures of internal components under standard operating conditions. Battery endurance is tested prior to sale and normal consumable wear, accidental breakage, liquid spills, power surge damage, or third-party repair tampering are not covered.",
      "terms_and_conditions": "All product specifications, pricing in Indian Rupees (INR), and stock statuses displayed on Bharat Tech Solutions are maintained by our store team and subject to live stock confirmation via WhatsApp or in-person visit. Refurbished devices are pre-owned enterprise or consumer hardware inspected and graded as Like New, Excellent, Good, or Fair. Repair estimates are shared after physical diagnostic inspection and work proceeds only upon customer approval.",
      "return_and_refund_policy": "Customers are encouraged to thoroughly test their refurbished laptop or accessory at our East Vinod Nagar store or review all diagnostic checks prior to handover. If a covered hardware issue arises within 7 days of purchase that cannot be resolved via store repair, we offer a replacement of equal value or a fair resolution in accordance with your purchase invoice terms. Customized upgrades and completed repair labor are non-refundable."
    },
    "updated_at": "2026-11-14T19:21:15.571Z",
    "social_links": {
      "youtube": "https://youtube.com",
      "facebook": "https://facebook.com",
      "linkedin": "https://linkedin.com",
      "instagram": "https://instagram.com"
    },
    "business_name": "Bharat Tech Solutions",
    "hero_headline": "Premium Technology. Smarter Choices.",
    "business_hours": {
      "Friday": {
        "open": "11:00",
        "close": "19:00",
        "label": "11:00 AM – 7:00 PM",
        "closed": false
      },
      "Monday": {
        "open": "11:00",
        "close": "19:00",
        "label": "11:00 AM – 7:00 PM",
        "closed": false
      },
      "Sunday": {
        "open": "11:00",
        "close": "19:00",
        "label": "CLOSED",
        "closed": true
      },
      "Tuesday": {
        "open": "11:00",
        "close": "19:00",
        "label": "11:00 AM – 7:00 PM",
        "closed": false
      },
      "Saturday": {
        "open": "11:00",
        "close": "19:00",
        "label": "11:00 AM – 7:00 PM",
        "closed": false
      },
      "Thursday": {
        "open": "11:00",
        "close": "19:00",
        "label": "11:00 AM – 7:00 PM",
        "closed": false
      },
      "Wednesday": {
        "open": "11:00",
        "close": "19:00",
        "label": "11:00 AM – 7:00 PM",
        "closed": false
      }
    },
    "directions_url": "https://www.google.com/maps/search/?api=1&query=Ground%20Floor%2C%20B-1East%2C%20Block%20B%2C%20East%20Vinod%20Nagar%2C%20New%20Delhi%2C%20Delhi%2C%20110091",
    "footer_tagline": "Quality-tested refurbished laptops, genuine accessories, and transparent component-level repair services in East Vinod Nagar, New Delhi.",
    "rental_headline": "Need a Laptop Without Buying One?",
    "whatsapp_number": "+919999629747",
    "hero_subheadline": "Discover quality-tested refurbished laptops, essential accessories, and reliable laptop repair services at Bharat Tech Solutions.",
    "maps_embed_query": "Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi 110091",
    "warranty_summary": "Every refurbished laptop includes a documented 3 to 6-month hardware store warranty covering motherboard, RAM, SSD, and functional components.",
    "rental_subheading": "Flexible laptop rental solutions are coming soon to Bharat Tech Solutions.",
    "rental_coming_soon_enabled": true
  },
  "reviews": [
    {
      "id": "rev-1",
      "rating": 5,
      "created_at": "2026-10-05T10:00:00.000Z",
      "role_or_org": "Software Consultant · Preet Vihar, New Delhi",
      "is_published": true,
      "customer_name": "Vikramaditya Nair",
      "outcome_quote": "Inspected the exact unit in person at East Vinod Nagar, verified battery health on the spot, and have used it daily for 5 months with zero issues.",
      "before_context": "Needed a fast, reliable ThinkPad X1 Carbon within ₹50,000 without risking unverified online listings."
    },
    {
      "id": "rev-2",
      "rating": 5,
      "created_at": "2026-10-18T10:00:00.000Z",
      "role_or_org": "Architecture Student · Mayur Vihar, Delhi",
      "is_published": true,
      "customer_name": "Ananya Deshmukh",
      "outcome_quote": "Bharat Tech Solutions diagnosed the hinge and cooling fan within an hour, shared a transparent quote, and delivered it back running cool and fast.",
      "before_context": "My old workstation was thermal-throttling and needed both a display hinge repair and NVMe SSD upgrade before jury week."
    },
    {
      "id": "rev-3",
      "rating": 5,
      "created_at": "2026-11-01T10:00:00.000Z",
      "role_or_org": "Operations Director · Noida Sector 18",
      "is_published": true,
      "customer_name": "Rajeshwar Kapoor",
      "outcome_quote": "Picked up six Dell Latitude 5420 units in Excellent grade with matching chargers and clear store warranty documentation.",
      "before_context": "Outfitting a 6-person accounting desk with uniform enterprise laptops under a strict capital budget."
    }
  ],
  "banners": [
    {
      "id": "ban-1",
      "title": "Precision-Tested Enterprise Hardware",
      "cta_href": "/repair",
      "subtitle": "Every refurbished laptop clears a 24-point hardware, thermal, and battery check before reaching our shelf.",
      "cta_label": "Explore Repair & Inspection",
      "image_url": "/src/assets/images/repair_precision_lab_1794677098474.jpg",
      "is_active": true,
      "placement": "homepage-craft",
      "sort_order": 1
    },
    {
      "id": "ban-2",
      "title": "Flexible Laptop Rentals — Coming Soon",
      "cta_href": "/rent",
      "subtitle": "Short-term and monthly plans for students, founders, and project teams in Delhi NCR.",
      "cta_label": "Register Rental Interest",
      "image_url": "/src/assets/images/rental_workspace_hero_1794677097574.jpg",
      "is_active": true,
      "placement": "homepage-rental",
      "sort_order": 2
    }
  ]
};
