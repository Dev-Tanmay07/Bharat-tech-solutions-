import dynamicComponent from 'next/dynamic';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getFeaturedLaptops, getProducts } from '@/lib/products';
import { getSettings, waLink } from '@/lib/settings';

export const dynamic = 'force-dynamic';

const Hero3D = dynamicComponent(() => import('@/components/Hero3D'), {
  ssr: false,
  loading: () => (
    <div className="hero-3d-fallback">
      <div style={{ fontSize: '4.5rem', marginBottom: '10px' }}>💻</div>
      <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Certified Refurbished Laptops</h3>
      <p style={{ opacity: 0.85, fontSize: '0.85rem' }}>Loading 3D Studio Preview...</p>
    </div>
  ),
});

export default async function HomePage() {
  const [featuredLaptops, allLaptops, settings] = await Promise.all([
    getFeaturedLaptops(),
    getProducts({ limit: 12 }),
    getSettings(),
  ]);

  const shopName = settings.shop_name || 'Bharat Tech Solutions';
  const whatsappNumber = settings.whatsapp_number;
  const askWaLink = waLink(
    whatsappNumber,
    'Hi Bharat Tech Solutions, I would like to inquire about your available refurbished laptops and pricing.'
  );

  return (
    <div>
      {/* 1. Amazon-Style Hero Banner with 3D Studio */}
      <section className="amz-hero-banner">
        <div className="container">
          <div className="amz-hero-grid">
            <div>
              <div className="amz-hero-pill">
                <span>🛡️</span> Verified 30-Point Certified Refurbished
              </div>
              <h1 className="amz-hero-headline">
                Great Deals on <span>Refurbished Laptops</span> with Warranty
              </h1>
              <p className="amz-hero-desc">
                Save up to 70% on commercial business laptops (Dell Latitude, ThinkPad, HP EliteBook). Pre-tested, cleaned, and delivered with original charger and warranty.
              </p>

              <div className="amz-hero-ctas">
                <Link href="/laptops" className="btn btn-primary" style={{ padding: '12px 24px', fontSize: '1rem' }}>
                  Explore All Laptop Deals
                </Link>
                <a
                  href={askWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ padding: '12px 24px', fontSize: '1rem' }}
                >
                  Order Directly on WhatsApp
                </a>
              </div>

              <div className="amz-pill-badges">
                <span className="amz-pill-badge">✓ Up to 6 Months Warranty</span>
                <span className="amz-pill-badge">✓ Free Genuine Charger</span>
                <span className="amz-pill-badge">✓ Store Pickup or Express Delivery</span>
              </div>
            </div>

            {/* Advanced 3D Showcase Box */}
            <div className="amz-3d-box">
              <Hero3D />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Amazon-Style Overlapping Quadrant Cards (Top Side) */}
      <div className="container amz-quad-container">
        <div className="amz-quad-grid">
          {/* Card 1: Laptop Deals */}
          <div className="amz-quad-card">
            <h2 className="amz-quad-title">Refurbished Laptops | Up to 70% Off</h2>
            <div className="amz-quad-subitems">
              <Link href="/laptops?q=i5" className="amz-quad-item">
                <div className="amz-quad-item-img">💻</div>
                <span className="amz-quad-item-label">Intel Core i5 Models</span>
              </Link>
              <Link href="/laptops?q=i7" className="amz-quad-item">
                <div className="amz-quad-item-img">⚡</div>
                <span className="amz-quad-item-label">Core i7 Workstations</span>
              </Link>
              <Link href="/laptops?brand=Lenovo" className="amz-quad-item">
                <div className="amz-quad-item-img">💼</div>
                <span className="amz-quad-item-label">Lenovo ThinkPads</span>
              </Link>
              <Link href="/laptops?brand=Dell" className="amz-quad-item">
                <div className="amz-quad-item-img">🏢</div>
                <span className="amz-quad-item-label">Dell Latitude Series</span>
              </Link>
            </div>
            <Link href="/laptops" className="amz-quad-link">
              See all refurbished deals &rarr;
            </Link>
          </div>

          {/* Card 2: Laptop Repair Services */}
          <div className="amz-quad-card">
            <h2 className="amz-quad-title">Laptop Repair | Same Day Workshop</h2>
            <div className="amz-quad-subitems">
              <Link href="/repair" className="amz-quad-item">
                <div className="amz-quad-item-img">🖥️</div>
                <span className="amz-quad-item-label">Display & Screen</span>
              </Link>
              <Link href="/repair" className="amz-quad-item">
                <div className="amz-quad-item-img">🔋</div>
                <span className="amz-quad-item-label">Battery & Charger</span>
              </Link>
              <Link href="/repair" className="amz-quad-item">
                <div className="amz-quad-item-img">🚀</div>
                <span className="amz-quad-item-label">SSD Speed Upgrade</span>
              </Link>
              <Link href="/repair" className="amz-quad-item">
                <div className="amz-quad-item-img">🔬</div>
                <span className="amz-quad-item-label">Motherboard Repair</span>
              </Link>
            </div>
            <Link href="/repair" className="amz-quad-link">
              Book a repair estimate &rarr;
            </Link>
          </div>

          {/* Card 3: 3D Studio & Quality Assurance */}
          <div className="amz-quad-card">
            <h2 className="amz-quad-title">3D Studio & Hardware Inspection</h2>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', marginBottom: '14px' }}>
              <div
                style={{
                  background: 'linear-gradient(135deg, #0f2328, #18333a)',
                  borderRadius: 'var(--radius-xs)',
                  padding: '16px',
                  color: '#ffffff',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🔍</div>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#febd69', marginBottom: '4px' }}>
                  Interactive 360° Inspection
                </p>
                <p style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                  Rotate the 3D model above to inspect finish, ports, and hinges.
                </p>
              </div>
            </div>
            <Link href="/laptops" className="amz-quad-link">
              Explore tested models &rarr;
            </Link>
          </div>

          {/* Card 4: Trust & Guarantee */}
          <div className="amz-quad-card">
            <h2 className="amz-quad-title">Why Buy From {shopName}?</h2>
            <div className="amz-quad-subitems">
              <div className="amz-quad-item">
                <div className="amz-quad-item-img">🛡️</div>
                <span className="amz-quad-item-label">Written Warranty</span>
              </div>
              <div className="amz-quad-item">
                <div className="amz-quad-item-img">🔌</div>
                <span className="amz-quad-item-label">Original Charger</span>
              </div>
              <div className="amz-quad-item">
                <div className="amz-quad-item-img">💬</div>
                <span className="amz-quad-item-label">WhatsApp Order</span>
              </div>
              <div className="amz-quad-item">
                <div className="amz-quad-item-img">🏪</div>
                <span className="amz-quad-item-label">In-Store Demo</span>
              </div>
            </div>
            <Link href="/contact" className="amz-quad-link">
              Visit our store &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Amazon Product Showcase: Today's Deals on Refurbished Laptops */}
      <section className="container">
        <div className="amz-section-box">
          <div className="amz-section-header">
            <div>
              <h2 className="amz-section-title">Today&apos;s Deals on Refurbished Laptops</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Hand-tested commercial units. Click &quot;Order on WhatsApp&quot; to confirm availability.
              </p>
            </div>
            <Link href="/laptops" className="amz-section-link">
              See all {allLaptops.length} laptops &rarr;
            </Link>
          </div>

          {featuredLaptops.length > 0 ? (
            <div className="amz-product-grid">
              {featuredLaptops.map((laptop) => (
                <ProductCard
                  key={laptop.id}
                  product={laptop}
                  whatsappNumber={whatsappNumber}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">💻</div>
              <h3 className="empty-state-title">New Batch Being Inspected</h3>
              <p className="empty-state-desc">
                Contact us on WhatsApp to get early reserve access to newly arrived corporate stock!
              </p>
              <a
                href={askWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Inquire on WhatsApp
              </a>
            </div>
          )}
        </div>
      </section>

      {/* 4. Brand Category Strip (Amazon-Style) */}
      <section className="container">
        <div className="amz-section-box">
          <div className="amz-section-header">
            <h2 className="amz-section-title">Shop by Commercial Brand</h2>
            <Link href="/laptops" className="amz-section-link">
              View all brands &rarr;
            </Link>
          </div>

          <div className="amz-brand-strip">
            <Link href="/laptops?brand=Lenovo" className="amz-brand-card">
              <div className="amz-brand-icon">L</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-main)' }}>Lenovo ThinkPad</strong>
                <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>T480, X1 Carbon, Yoga</span>
              </div>
            </Link>

            <Link href="/laptops?brand=Dell" className="amz-brand-card">
              <div className="amz-brand-icon">D</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-main)' }}>Dell Latitude</strong>
                <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>5490, 7490, Precision</span>
              </div>
            </Link>

            <Link href="/laptops?brand=HP" className="amz-brand-card">
              <div className="amz-brand-icon">H</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-main)' }}>HP EliteBook</strong>
                <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>840 G5, Folio, ProBook</span>
              </div>
            </Link>

            <Link href="/laptops?brand=Apple" className="amz-brand-card">
              <div className="amz-brand-icon">🍎</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-main)' }}>Apple MacBook</strong>
                <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>Air & Pro Retina Models</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. In-House Laptop Repair & Upgrade Workshop Section */}
      <section className="container">
        <div className="amz-section-box">
          <div className="amz-section-header">
            <div>
              <h2 className="amz-section-title">In-House Repair Lab & Upgrade Solutions</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Screen broken or laptop freezing? Most repairs completed in under 2 hours.
              </p>
            </div>
            <Link href="/repair" className="amz-section-link">
              Full repair price guide &rarr;
            </Link>
          </div>

          <div className="amz-service-grid">
            <div className="amz-service-card">
              <div className="amz-service-top">
                <div className="amz-service-icon">🖥️</div>
                <div className="amz-service-title">Screen Replacement</div>
              </div>
              <p className="amz-service-desc">
                Original IPS displays installed in 60 to 90 minutes. FHD, 4K, and anti-glare panels in stock.
              </p>
              <Link href="/repair" className="amz-quad-link">
                Get screen quote &rarr;
              </Link>
            </div>

            <div className="amz-service-card">
              <div className="amz-service-top">
                <div className="amz-service-icon">⚡</div>
                <div className="amz-service-title">SSD Speed Boost</div>
              </div>
              <p className="amz-service-desc">
                Transform a sluggish laptop with NVMe/SATA SSDs and RAM expansion. Done in 45 minutes with data safe.
              </p>
              <Link href="/repair" className="amz-quad-link">
                Speed upgrade options &rarr;
              </Link>
            </div>

            <div className="amz-service-card">
              <div className="amz-service-top">
                <div className="amz-service-icon">🔋</div>
                <div className="amz-service-title">Battery & Port Fix</div>
              </div>
              <p className="amz-service-desc">
                High-capacity Grade-A OEM replacement batteries and fast-charging USB-C / DC jack repairs.
              </p>
              <Link href="/repair" className="amz-quad-link">
                Check battery pricing &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Customer Testimonials (Amazon-Style Verified Reviews) */}
      <section className="container" style={{ marginBottom: '40px' }}>
        <div className="amz-section-box">
          <div className="amz-section-header">
            <div>
              <h2 className="amz-section-title">Verified Customer Reviews</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <span style={{ color: '#de7921', fontSize: '1.1rem' }}>★★★★★</span>
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>4.9 out of 5 stars</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>(350+ customers in Delhi & India)</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xs)', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#d1e2e6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  R
                </div>
                <div>
                  <strong style={{ fontSize: '0.85rem', display: 'block' }}>Rahul Verma</strong>
                  <span style={{ fontSize: '0.725rem', color: '#059669', fontWeight: 600 }}>✓ Verified Purchase</span>
                </div>
              </div>
              <div style={{ color: '#de7921', fontSize: '0.85rem', marginBottom: '6px' }}>★★★★★ <span style={{ color: '#0f1111', fontWeight: 700, fontSize: '0.85rem' }}>ThinkPad T480 - Excellent Machine</span></div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Purchased for full-stack programming. The battery backup is outstanding, and the SSD speed is blisteringly fast. Looks almost brand new!
              </p>
            </div>

            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xs)', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fed7aa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  P
                </div>
                <div>
                  <strong style={{ fontSize: '0.85rem', display: 'block' }}>Pooja Sharma</strong>
                  <span style={{ fontSize: '0.725rem', color: '#059669', fontWeight: 600 }}>✓ Verified Store Repair</span>
                </div>
              </div>
              <div style={{ color: '#de7921', fontSize: '0.85rem', marginBottom: '6px' }}>★★★★★ <span style={{ color: '#0f1111', fontWeight: 700, fontSize: '0.85rem' }}>Screen replaced in under 2 hours</span></div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Got my Dell laptop screen replaced in under two hours. Very polite staff and honest pricing without hidden diagnostic charges.
              </p>
            </div>

            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xs)', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  A
                </div>
                <div>
                  <strong style={{ fontSize: '0.85rem', display: 'block' }}>Amit Singhal</strong>
                  <span style={{ fontSize: '0.725rem', color: '#059669', fontWeight: 600 }}>✓ Verified WhatsApp Order</span>
                </div>
              </div>
              <div style={{ color: '#de7921', fontSize: '0.85rem', marginBottom: '6px' }}>★★★★★ <span style={{ color: '#0f1111', fontWeight: 700, fontSize: '0.85rem' }}>Fast WhatsApp checkout & delivery</span></div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Ordered two HP EliteBooks for our accounting firm via WhatsApp. The owner answered all my questions, sent clear photos, and delivered on the same day.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
