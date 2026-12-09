import { notFound } from 'next/navigation';
import Link from 'next/link';
import Gallery from '@/components/Gallery';
import { getProductById, isValidId } from '@/lib/products';
import { getSettings, formatRupees, waLink, productMessage } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  if (!isValidId(params.id)) return { title: 'Laptop Not Found' };
  const product = await getProductById(params.id);
  if (!product) return { title: 'Laptop Not Found' };

  return {
    title: `${product.name} (${product.brand}) | Bharat Tech Solutions`,
    description: `Refurbished ${product.brand} laptop: ${product.processor || ''} with ${product.ram || ''} and ${product.storage || ''}. Available for ₹${Number(product.price).toLocaleString('en-IN')}.`,
  };
}

export default async function LaptopDetailPage({ params }) {
  const { id } = params;

  if (!isValidId(id)) {
    notFound();
  }

  const [product, settings] = await Promise.all([
    getProductById(id),
    getSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const whatsappNumber = settings.whatsapp_number;
  const waUrl = product.in_stock
    ? waLink(whatsappNumber, productMessage(product))
    : null;

  const specsList = [
    { label: 'Brand', value: product.brand },
    { label: 'Processor', value: product.processor },
    { label: 'RAM Memory', value: product.ram },
    { label: 'Storage', value: product.storage },
    { label: 'Display', value: product.display },
    { label: 'Condition', value: product.condition ? `${product.condition} (Refurbished)` : null },
    { label: 'Warranty', value: product.warranty },
  ].filter((item) => Boolean(item.value && String(item.value).trim()));

  return (
    <div className="section">
      <div className="container">
        {/* Breadcrumb Navigation */}
        <nav style={{ marginBottom: '24px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          <Link href="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Home</Link>
          <span style={{ margin: '0 8px' }}>/</span>
          <Link href="/laptops" style={{ color: 'var(--primary)', fontWeight: 600 }}>Laptops</Link>
          <span style={{ margin: '0 8px' }}>/</span>
          <span>{product.name}</span>
        </nav>

        <div className="detail-grid">
          {/* Left Column: Gallery */}
          <div>
            <Gallery photos={product.photos} title={product.name} />
          </div>

          {/* Right Column: Information & Actions */}
          <div className="detail-info">
            <span className="detail-brand">{product.brand}</span>
            <h1 className="detail-title">{product.name}</h1>

            <div className="detail-price-box">
              <span className="detail-price">{formatRupees(product.price)}</span>
              {product.in_stock ? (
                <span className="badge badge-in-stock" style={{ fontSize: '0.85rem', padding: '5px 12px' }}>
                  ✓ In Stock & Ready to Ship
                </span>
              ) : (
                <span className="badge badge-sold" style={{ fontSize: '0.85rem', padding: '5px 12px' }}>
                  ✕ Sold Out
                </span>
              )}
            </div>

            {/* Spec Table */}
            <div className="spec-table-wrap">
              <table className="spec-table">
                <tbody>
                  {specsList.map((spec, i) => (
                    <tr key={i}>
                      <th>{spec.label}</th>
                      <td>{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Description */}
            {product.description && (
              <div className="detail-description">
                <h3>Product Overview & Condition Notes</h3>
                <p>{product.description}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
              {product.in_stock ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ width: '100%', padding: '16px 24px', fontSize: '1.1rem' }}
                >
                  <span style={{ fontSize: '1.3rem' }}>💬</span>
                  <span>Order on WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="btn"
                  style={{
                    width: '100%',
                    padding: '16px 24px',
                    fontSize: '1.05rem',
                    backgroundColor: '#e2e8f0',
                    color: '#64748b',
                  }}
                >
                  This laptop has been sold
                </button>
              )}

              <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '10px' }}>
                {product.in_stock
                  ? 'Tapping will open WhatsApp with specs and price pre-filled for instant verification.'
                  : 'Message us on WhatsApp to get notified when another unit of this model arrives.'}
              </p>
            </div>

            {/* Trust Assurances */}
            <div
              style={{
                marginTop: '28px',
                padding: '20px',
                backgroundColor: 'var(--bg-muted)',
                borderRadius: 'var(--radius-md)',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                fontSize: '0.85rem',
              }}
            >
              <div>
                <strong>✓ Genuine Charger:</strong> Original adapter included
              </div>
              <div>
                <strong>✓ Stress Tested:</strong> Passed 30+ quality audits
              </div>
              <div>
                <strong>✓ 7-Day Checking:</strong> Complete replacement warranty
              </div>
              <div>
                <strong>✓ Store Pickup:</strong> Test in-person before taking home
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
