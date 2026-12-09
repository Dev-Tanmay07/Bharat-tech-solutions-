import Link from 'next/link';
import { getSettings, waLink, normalizePhone, mapsLink } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }) {
  const settings = await getSettings();
  const shopName = settings.shop_name || 'Bharat Tech Solutions';
  const address = settings.address || 'Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi, 110092';
  const googleMapsUrl = mapsLink(address);
  const generalWaLink = waLink(
    settings.whatsapp_number,
    'Hi Bharat Tech Solutions, I would like to inquire about laptops and repair services.'
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* 1. Amazon Top Navigation Bar */}
      <header className="amz-header-top">
        {/* Brand Logo */}
        <Link href="/" className="amz-logo-wrap">
          <div className="amz-logo-icon">B</div>
          <div className="amz-logo-text">
            <span className="amz-brand-title">Bharat Tech</span>
            <span className="amz-brand-sub">.in Solutions</span>
          </div>
        </Link>

        {/* Deliver To Pin */}
        <Link href="/contact" className="amz-deliver-box">
          <span style={{ fontSize: '1.2rem' }}>📍</span>
          <div>
            <div className="amz-deliver-text">Deliver to India</div>
            <div className="amz-deliver-location">East Vinod Nagar, Delhi</div>
          </div>
        </Link>

        {/* Amazon Central Search Bar */}
        <form method="GET" action="/laptops" className="amz-search-bar">
          <select name="brand" className="amz-search-cat" defaultValue="">
            <option value="">All Laptops</option>
            <option value="Dell">Dell</option>
            <option value="Lenovo">Lenovo</option>
            <option value="HP">HP</option>
            <option value="Apple">Apple</option>
          </select>
          <input
            type="text"
            name="q"
            placeholder="Search refurbished laptops (e.g. ThinkPad T480, i5 8th Gen, 16GB RAM)..."
            className="amz-search-input"
          />
          <button type="submit" className="amz-search-btn" aria-label="Search">
            🔍
          </button>
        </form>

        {/* Action Links */}
        <div className="amz-header-actions">
          {settings.phone && (
            <a href={`tel:${normalizePhone(settings.phone)}`} className="amz-nav-link-box">
              <span className="amz-link-line1">Call Inquiries</span>
              <span className="amz-link-line2">{settings.phone}</span>
            </a>
          )}

          <Link href="/repair" className="amz-nav-link-box">
            <span className="amz-link-line1">Fast In-House</span>
            <span className="amz-link-line2">Repairs & Upgrades</span>
          </Link>

          <a
            href={generalWaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="amz-wa-cart-btn"
            aria-label="Direct WhatsApp Ordering"
          >
            <span style={{ fontSize: '1.25rem' }}>💬</span>
            <div>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', opacity: 0.9 }}>Order Now</div>
              <div style={{ fontSize: '0.85rem' }}>WhatsApp</div>
            </div>
          </a>
        </div>
      </header>

      {/* 2. Amazon Sub-Navbar */}
      <nav className="amz-subnav" aria-label="Quick Category Filters">
        <Link href="/laptops" className="amz-subnav-link highlight">
          <span>☰</span> All Refurbished Laptops
        </Link>
        <Link href="/laptops?q=i5" className="amz-subnav-link">
          Core i5 Deals
        </Link>
        <Link href="/laptops?q=i7" className="amz-subnav-link">
          Core i7 Heavy-Duty
        </Link>
        <Link href="/laptops?brand=Lenovo" className="amz-subnav-link">
          ThinkPads
        </Link>
        <Link href="/laptops?brand=Dell" className="amz-subnav-link">
          Dell Latitude
        </Link>
        <Link href="/laptops?brand=HP" className="amz-subnav-link">
          HP EliteBook
        </Link>
        <Link href="/repair" className="amz-subnav-link highlight">
          🔧 Repair in 60 Mins
        </Link>
        <Link href="/contact" className="amz-subnav-link">
          📍 Store & Timings
        </Link>
      </nav>

      {/* 3. Main Dynamic Content */}
      <main style={{ flex: 1 }}>{children}</main>

      {/* Floating WhatsApp Quick Action Button */}
      <a
        href={generalWaLink}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float"
        aria-label="Quick WhatsApp Inquiry"
      >
        <span style={{ fontSize: '1.4rem' }}>💬</span>
        <span style={{ display: 'none' }} className="d-md-inline">Order on WhatsApp</span>
      </a>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-nav-bar" aria-label="Mobile Navigation">
        <Link href="/" className="mobile-nav-item">
          <span style={{ fontSize: '1.2rem' }}>🏠</span>
          <span>Home</span>
        </Link>
        <Link href="/laptops" className="mobile-nav-item">
          <span style={{ fontSize: '1.2rem' }}>💻</span>
          <span>Laptops</span>
        </Link>
        <Link href="/repair" className="mobile-nav-item">
          <span style={{ fontSize: '1.2rem' }}>🔧</span>
          <span>Repair</span>
        </Link>
        <Link href="/contact" className="mobile-nav-item">
          <span style={{ fontSize: '1.2rem' }}>📍</span>
          <span>Store</span>
        </Link>
      </nav>

      {/* 4. Amazon Footer */}
      <footer>
        <a href="#" className="amz-back-to-top">
          Back to top ↑
        </a>

        <div className="amz-footer-main">
          <div className="amz-footer-cols">
            <div className="amz-footer-col">
              <h4>Get to Know Us</h4>
              <ul>
                <li><Link href="/">About Bharat Tech Solutions</Link></li>
                <li><Link href="/laptops">30-Point Quality Inspection</Link></li>
                <li><Link href="/contact">Store Location & Directions</Link></li>
              </ul>
            </div>

            <div className="amz-footer-col">
              <h4>Connect With Us</h4>
              <ul>
                <li>
                  <a href={generalWaLink} target="_blank" rel="noopener noreferrer">
                    Official WhatsApp: +{normalizePhone(settings.whatsapp_number)}
                  </a>
                </li>
                {settings.phone && (
                  <li>
                    <a href={`tel:${normalizePhone(settings.phone)}`}>
                      Phone: {settings.phone}
                    </a>
                  </li>
                )}
                {settings.email && (
                  <li>
                    <a href={`mailto:${settings.email}`}>
                      Email: {settings.email}
                    </a>
                  </li>
                )}
                <li><span>Hours: {settings.hours}</span></li>
                <li style={{ marginTop: '4px' }}>
                  <span style={{ color: '#cbd5e1', fontSize: '0.8rem', lineHeight: 1.4, display: 'block' }}>
                    📍 {address}
                  </span>
                </li>
                <li style={{ marginTop: '2px' }}>
                  <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#febd69', fontWeight: 600 }}>
                    🗺️ Open in Google Maps ↗
                  </a>
                </li>
              </ul>
            </div>

            <div className="amz-footer-col">
              <h4>Refurbished Categories</h4>
              <ul>
                <li><Link href="/laptops?brand=Lenovo">Lenovo ThinkPads (T480, X1 Carbon)</Link></li>
                <li><Link href="/laptops?brand=Dell">Dell Latitude Business Series</Link></li>
                <li><Link href="/laptops?brand=HP">HP EliteBook Ultrabooks</Link></li>
                <li><Link href="/laptops?q=SSD">High-Speed SSD Laptops</Link></li>
              </ul>
            </div>

            <div className="amz-footer-col">
              <h4>Repair Services</h4>
              <ul>
                <li><Link href="/repair">Laptop Screen Replacement</Link></li>
                <li><Link href="/repair">Keyboard & Trackpad Repair</Link></li>
                <li><Link href="/repair">Battery & Charging Ports</Link></li>
                <li><Link href="/repair">Chip-Level Motherboard Diagnostic</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="amz-footer-sub">
          <p style={{ marginBottom: '6px' }}>
            &copy; {new Date().getFullYear()} {shopName}. Grade-A Refurbished Laptops & Laptop Repair in India.
          </p>
          <p style={{ opacity: 0.7, marginBottom: '8px' }}>
            All brands and trademarks (Dell, HP, Lenovo, Apple) belong to their respective owners. Direct WhatsApp order checkout.
          </p>
          <div style={{ marginTop: '10px' }}>
            <a
              href="/bharat-tech-solutions.zip"
              download="bharat-tech-solutions.zip"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px',
                color: '#febd69',
                fontSize: '0.8rem',
                fontWeight: 600,
                textDecoration: 'none',
                transition: 'all 0.2s ease',
              }}
            >
              📦 Download Full Project ZIP (.zip)
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
