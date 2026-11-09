import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getProducts, getDistinctBrands } from '@/lib/products';
import { getSettings, waLink } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function LaptopsPage({ searchParams }) {
  const qSearch = searchParams?.q || '';
  const selectedBrand = searchParams?.brand || '';

  const [products, brands, settings] = await Promise.all([
    getProducts({ qSearch, brand: selectedBrand, limit: 100 }),
    getDistinctBrands(),
    getSettings(),
  ]);

  const whatsappNumber = settings.whatsapp_number;
  const generalWaLink = waLink(
    whatsappNumber,
    `Hi, I am looking for a refurbished laptop${qSearch ? ` matching "${qSearch}"` : ''}${selectedBrand ? ` by ${selectedBrand}` : ''}. What options do you have in stock?`
  );

  return (
    <div className="section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '32px' }}>
          <span className="section-tag">Direct WhatsApp Ordering</span>
          <h1 className="section-title">Certified Refurbished Laptops</h1>
          <p className="section-desc">
            Explore tested, certified business laptops. Select any model to inspect detailed photos, complete specifications, or tap WhatsApp to lock your order.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="filter-bar">
          <form method="GET" action="/laptops" className="filter-form">
            <div className="filter-input-wrap">
              <input
                type="text"
                name="q"
                defaultValue={qSearch}
                placeholder="Search by laptop name or processor (e.g. ThinkPad, i5, 8th Gen)..."
                className="filter-input"
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <select name="brand" defaultValue={selectedBrand} className="filter-select">
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <button type="submit" className="btn btn-primary">
                Search
              </button>

              {(qSearch || selectedBrand) && (
                <Link href="/laptops" className="btn btn-outline">
                  Clear
                </Link>
              )}
            </div>
          </form>
        </div>

        {/* Active Query Status */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Showing <strong>{products.length}</strong> {products.length === 1 ? 'laptop' : 'laptops'}
            {selectedBrand && ` in ${selectedBrand}`}
            {qSearch && ` matching "${qSearch}"`}
          </p>
          <span style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 600 }}>
            ● In-stock items prioritized
          </span>
        </div>

        {/* Product Cards Grid */}
        {products.length > 0 ? (
          <div className="amz-product-grid">
            {products.map((laptop) => (
              <ProductCard
                key={laptop.id}
                product={laptop}
                whatsappNumber={whatsappNumber}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3 className="empty-state-title">No Laptops Found</h3>
            <p className="empty-state-desc">
              We couldn&apos;t find any laptop matching your search criteria. Try clearing your filters or message us on WhatsApp with your desired configuration.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link href="/laptops" className="btn btn-outline">
                View All Laptops
              </Link>
              <a
                href={generalWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Inquire on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
