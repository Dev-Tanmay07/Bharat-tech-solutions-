import Link from 'next/link';
import { formatRupees, waLink, productMessage } from '@/lib/settings';

export default function ProductCard({ product, whatsappNumber }) {
  if (!product) return null;

  const hasPhoto = Array.isArray(product.photos) && product.photos.length > 0 && product.photos[0];
  const photoUrl = hasPhoto ? product.photos[0] : null;

  const waUrl = product.in_stock
    ? waLink(whatsappNumber, productMessage(product))
    : null;

  // Approximate original MRP for refurbished display (typically ~2.8x of refurb price)
  const currentPrice = Number(product.price) || 0;
  const estimatedMrp = Math.round(currentPrice * 2.8 / 500) * 500;
  const discountPct = Math.min(80, Math.max(45, Math.round(((estimatedMrp - currentPrice) / estimatedMrp) * 100)));

  // Deterministic ratings based on product id
  const ratingStars = '★★★★★';
  const ratingScore = (4.7 + ((product.id * 3) % 4) / 10).toFixed(1);
  const ratingCount = 45 + ((product.id * 17) % 180);

  return (
    <article className="amz-card">
      <div className="amz-card-badge-top">
        {product.featured && product.in_stock && (
          <span className="amz-badge-choice">
            Bharat&apos;s <span>Choice</span>
          </span>
        )}
        {product.in_stock && (
          <span className="amz-badge-deal">Limited time deal</span>
        )}
      </div>

      <Link href={`/laptops/${product.id}`} className="amz-card-img-wrap" tabIndex={-1}>
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`${product.brand || 'Refurbished'} ${product.name}`}
            loading="lazy"
          />
        ) : (
          <div style={{ fontSize: '4.5rem', userSelect: 'none' }} aria-hidden="true">
            💻
          </div>
        )}
      </Link>

      <span className="amz-card-brand">{product.brand}</span>

      <h3 className="amz-card-title">
        <Link href={`/laptops/${product.id}`}>{product.name}</Link>
      </h3>

      {/* Ratings */}
      <div className="amz-ratings-row">
        <span className="amz-stars">{ratingStars}</span>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f1111' }}>{ratingScore}</span>
        <span className="amz-rating-count">({ratingCount})</span>
      </div>

      {/* Price block */}
      <div className="amz-price-row">
        <span className="amz-discount-pct">-{discountPct}%</span>
        <span className="amz-curr-price">
          <sup>₹</sup>{currentPrice.toLocaleString('en-IN')}
        </span>
      </div>

      <div className="amz-mrp-row">
        M.R.P.: <span className="amz-mrp-strike">₹{estimatedMrp.toLocaleString('en-IN')}</span>
      </div>

      {/* Delivery line */}
      <div className="amz-delivery-line">
        <span className="amz-delivery-bold">FREE Delivery</span> by tomorrow or test in-store today.
      </div>

      {/* Specs pills */}
      <div className="amz-specs-list">
        {product.processor && <span className="amz-spec-tag">{product.processor}</span>}
        {product.ram && <span className="amz-spec-tag">{product.ram}</span>}
        {product.storage && <span className="amz-spec-tag">{product.storage}</span>}
        {product.warranty && <span className="amz-spec-tag" style={{ color: '#059669', borderColor: '#a7f3d0' }}>🛡️ {product.warranty}</span>}
      </div>

      {/* Buttons */}
      {product.in_stock ? (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="amz-btn-buy wa"
          aria-label={`Order ${product.name} on WhatsApp`}
        >
          <span style={{ fontSize: '1.1rem' }}>💬</span>
          <span>Order on WhatsApp</span>
        </a>
      ) : (
        <button disabled className="amz-btn-buy">
          Sold Out
        </button>
      )}

      <Link href={`/laptops/${product.id}`} className="amz-btn-secondary">
        View Full Specifications
      </Link>
    </article>
  );
}
