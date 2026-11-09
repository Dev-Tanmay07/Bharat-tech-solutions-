import { q } from './db';

export function isValidId(id) {
  return typeof id === 'string' || typeof id === 'number'
    ? /^\d+$/.test(String(id).trim())
    : false;
}

export function validateProduct(data) {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Product payload is missing or invalid.' };
  }

  const name = String(data.name || '').trim();
  if (!name) {
    return { valid: false, error: 'Laptop name is required.' };
  }
  if (name.length > 150) {
    return { valid: false, error: 'Laptop name must not exceed 150 characters.' };
  }

  const brand = String(data.brand || '').trim();
  if (!brand) {
    return { valid: false, error: 'Brand is required.' };
  }
  if (brand.length > 50) {
    return { valid: false, error: 'Brand must not exceed 50 characters.' };
  }

  const priceNum = Number(data.price);
  if (data.price === undefined || data.price === null || isNaN(priceNum) || !Number.isInteger(priceNum) || priceNum < 0 || priceNum > 10000000) {
    return { valid: false, error: 'Price must be a valid whole number between ₹0 and ₹10,000,000.' };
  }

  // Photos validation
  let photos = [];
  if (Array.isArray(data.photos)) {
    if (data.photos.length > 8) {
      return { valid: false, error: 'You can upload a maximum of 8 photos.' };
    }
    for (const p of data.photos) {
      if (typeof p !== 'string') {
        return { valid: false, error: 'All photo URLs must be text strings.' };
      }
      const trimmed = p.trim();
      if (!trimmed) continue;
      if (trimmed.length > 500) {
        return { valid: false, error: 'Photo URL is too long (maximum 500 characters).' };
      }
      if (!trimmed.startsWith('https://') && !trimmed.startsWith('/uploads/')) {
        return { valid: false, error: 'Photo URLs must begin with "https://" or "/uploads/".' };
      }
      photos.push(trimmed);
    }
  }

  const allowedConditions = ['Excellent', 'Good', 'Fair'];
  const condition = allowedConditions.includes(data.condition) ? data.condition : 'Good';

  return {
    valid: true,
    sanitized: {
      name,
      brand,
      processor: data.processor ? String(data.processor).trim().slice(0, 100) : '',
      ram: data.ram ? String(data.ram).trim().slice(0, 50) : '',
      storage: data.storage ? String(data.storage).trim().slice(0, 50) : '',
      display: data.display ? String(data.display).trim().slice(0, 50) : '',
      condition,
      warranty: data.warranty ? String(data.warranty).trim().slice(0, 100) : '',
      price: priceNum,
      description: data.description ? String(data.description).trim().slice(0, 2000) : '',
      photos,
      in_stock: data.in_stock === undefined ? true : Boolean(data.in_stock),
      featured: Boolean(data.featured),
    },
  };
}

export async function getProducts({ qSearch = '', brand = '', inStockOnly = false, limit = 50 } = {}) {
  try {
    const conditions = [];
    const params = [];

    if (qSearch && qSearch.trim()) {
      params.push(`%${qSearch.trim()}%`);
      conditions.push(`(name ILIKE $${params.length} OR processor ILIKE $${params.length} OR brand ILIKE $${params.length})`);
    }

    if (brand && brand.trim() && brand.toLowerCase() !== 'all') {
      params.push(brand.trim());
      conditions.push(`LOWER(brand) = LOWER($${params.length})`);
    }

    if (inStockOnly) {
      conditions.push('in_stock = TRUE');
    }

    let sql = 'SELECT * FROM products';
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    // Order: in-stock first, then newest
    sql += ' ORDER BY in_stock DESC, created_at DESC';

    if (limit && Number.isInteger(limit)) {
      params.push(limit);
      sql += ` LIMIT $${params.length}`;
    }

    return await q(sql, params);
  } catch (err) {
    console.error('Error fetching products:', err.message);
    return [];
  }
}

export async function getFeaturedLaptops() {
  try {
    // Up to 6 in-stock products where featured is true; if fewer than 3, fall back to latest in-stock
    const featured = await q(
      'SELECT * FROM products WHERE in_stock = TRUE AND featured = TRUE ORDER BY created_at DESC LIMIT 6'
    );

    if (featured.length >= 3) {
      return featured;
    }

    // Fetch latest in-stock products up to 6
    const latest = await q(
      'SELECT * FROM products WHERE in_stock = TRUE ORDER BY created_at DESC LIMIT 6'
    );
    return latest;
  } catch (err) {
    console.error('Error fetching featured laptops:', err.message);
    return [];
  }
}

export async function getDistinctBrands() {
  try {
    const rows = await q(
      'SELECT DISTINCT brand FROM products WHERE brand IS NOT NULL AND brand != \'\' ORDER BY brand ASC'
    );
    return rows.map((r) => r.brand);
  } catch (err) {
    console.error('Error fetching distinct brands:', err.message);
    return [];
  }
}

export async function getProductById(id) {
  if (!isValidId(id)) return null;
  try {
    const rows = await q('SELECT * FROM products WHERE id = $1', [Number(id)]);
    return rows.length > 0 ? rows[0] : null;
  } catch (err) {
    console.error(`Error fetching product #${id}:`, err.message);
    return null;
  }
}

export async function createProduct(data) {
  const { sanitized } = validateProduct(data);
  const rows = await q(
    `INSERT INTO products (
      name, brand, processor, ram, storage, display, condition, warranty,
      price, description, photos, in_stock, featured
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8,
      $9, $10, $11, $12, $13
    ) RETURNING *`,
    [
      sanitized.name,
      sanitized.brand,
      sanitized.processor,
      sanitized.ram,
      sanitized.storage,
      sanitized.display,
      sanitized.condition,
      sanitized.warranty,
      sanitized.price,
      sanitized.description,
      sanitized.photos,
      sanitized.in_stock,
      sanitized.featured,
    ]
  );
  return rows[0];
}

export async function updateProduct(id, data) {
  if (!isValidId(id)) throw new Error('Invalid product ID');
  const { sanitized } = validateProduct(data);
  const rows = await q(
    `UPDATE products SET
      name = $1, brand = $2, processor = $3, ram = $4, storage = $5,
      display = $6, condition = $7, warranty = $8, price = $9,
      description = $10, photos = $11, in_stock = $12, featured = $13
    WHERE id = $14 RETURNING *`,
    [
      sanitized.name,
      sanitized.brand,
      sanitized.processor,
      sanitized.ram,
      sanitized.storage,
      sanitized.display,
      sanitized.condition,
      sanitized.warranty,
      sanitized.price,
      sanitized.description,
      sanitized.photos,
      sanitized.in_stock,
      sanitized.featured,
      Number(id),
    ]
  );
  return rows[0];
}

export async function patchProductStock(id, in_stock) {
  if (!isValidId(id)) throw new Error('Invalid product ID');
  const rows = await q(
    'UPDATE products SET in_stock = $1 WHERE id = $2 RETURNING *',
    [Boolean(in_stock), Number(id)]
  );
  return rows[0];
}

export async function deleteProduct(id) {
  if (!isValidId(id)) throw new Error('Invalid product ID');
  await q('DELETE FROM products WHERE id = $1', [Number(id)]);
  return true;
}
