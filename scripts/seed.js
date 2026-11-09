const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { Pool } = require('pg');

const localEnvPath = path.join(process.cwd(), '.env.local');
const defaultEnvPath = path.join(process.cwd(), '.env');

if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
}
if (fs.existsSync(defaultEnvPath)) {
  dotenv.config({ path: defaultEnvPath });
}

async function runSeed() {
  console.log('--- Bharat Tech Solutions Seeding Sample Laptops ---');

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('ERROR: DATABASE_URL is required to seed laptops.');
    process.exit(1);
  }

  const useSsl = process.env.DATABASE_SSL !== 'false';
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  });

  const sampleLaptops = [
    {
      name: 'Dell Latitude 5490 Business Laptop',
      brand: 'Dell',
      processor: 'Intel Core i5 8th Gen (8350U)',
      ram: '16GB DDR4',
      storage: '512GB NVMe SSD',
      display: '14.0-inch FHD (1920x1080) Anti-Glare',
      condition: 'Excellent',
      warranty: '6 Months Replacement Warranty',
      price: 21500,
      description: 'Corporate leased Grade-A condition Dell business series laptop. Tested on 30+ quality checkpoints including battery health, thermals, keyboard, and display. Includes original Dell fast charger.',
      photos: [],
      in_stock: true,
      featured: true,
    },
    {
      name: 'HP EliteBook 840 G5 Aluminum Ultrabook',
      brand: 'HP',
      processor: 'Intel Core i5 8th Gen (8250U)',
      ram: '8GB DDR4 (Expandable to 32GB)',
      storage: '256GB High-Speed SSD',
      display: '14.0-inch IPS FHD Slim Bezel',
      condition: 'Excellent',
      warranty: '6 Months Replacement Warranty',
      price: 22999,
      description: 'Sleek premium full-aluminum chassis ultrabook with Bang & Olufsen tuned audio and backlit keyboard. Battery backup 4+ hours. Fresh Windows 11 Pro installed and activated.',
      photos: [],
      in_stock: true,
      featured: true,
    },
    {
      name: 'Lenovo ThinkPad T480 Heavy-Duty Workhorse',
      brand: 'Lenovo',
      processor: 'Intel Core i7 8th Gen (8550U)',
      ram: '16GB DDR4 High Speed',
      storage: '512GB Fast M.2 SSD',
      display: '14.0-inch Full HD IPS Matte',
      condition: 'Good',
      warranty: '3 Months Shop Warranty + Lifetime Free Cleaning',
      price: 25500,
      description: 'Legendary ThinkPad ergonomics with dual-battery bridge system, spill-resistant keyboard, and dual Thunderbolt 3 ports. Ideal for programming, accounting, and intensive office use.',
      photos: [],
      in_stock: true,
      featured: true,
    },
  ];

  try {
    const client = await pool.connect();

    for (const laptop of sampleLaptops) {
      await client.query(
        `INSERT INTO products (
          name, brand, processor, ram, storage, display, condition, warranty,
          price, description, photos, in_stock, featured
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          laptop.name,
          laptop.brand,
          laptop.processor,
          laptop.ram,
          laptop.storage,
          laptop.display,
          laptop.condition,
          laptop.warranty,
          laptop.price,
          laptop.description,
          laptop.photos,
          laptop.in_stock,
          laptop.featured,
        ]
      );
      console.log(`Seeded: ${laptop.name}`);
    }

    console.log('Seeding completed successfully!');
    client.release();
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    await pool.end().catch(() => {});
    process.exit(1);
  }
}

runSeed();
