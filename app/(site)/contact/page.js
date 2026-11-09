import Link from 'next/link';
import { getSettings, waLink, normalizePhone, mapsLink } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us & Store Location | Bharat Tech Solutions',
  description: 'Visit our refurbished laptop store in East Vinod Nagar, New Delhi. Get store hours, address, phone number, and direct Google Maps directions.',
};

export default async function ContactPage() {
  const settings = await getSettings();
  const shopName = settings.shop_name || 'Bharat Tech Solutions';
  const whatsappNumber = settings.whatsapp_number;
  const address = settings.address || 'Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi, 110092';
  const googleMapsUrl = mapsLink(address);

  const contactWaLink = waLink(
    whatsappNumber,
    `Hi ${shopName}, I would like to get directions to your shop in East Vinod Nagar and ask about in-store laptop availability.`
  );

  return (
    <div className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Direct Store Location</span>
          <h1 className="section-title">Visit Our Store & Workshop</h1>
          <p className="section-desc">
            We welcome customers to visit our store in East Vinod Nagar, New Delhi to test refurbished laptops in-person, consult with our hardware engineers, or drop off laptops for repair.
          </p>
        </div>

        <div className="contact-grid">
          {/* Left Column: Contact Details & Google Maps Action */}
          <div className="contact-card">
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '24px' }}>
              Store Location & Contact
            </h2>

            <div className="contact-item">
              <div className="contact-icon" style={{ background: '#fef3c7', color: '#d97706' }}>📍</div>
              <div style={{ flex: 1 }}>
                <div className="contact-label">Shop Address</div>
                <div className="contact-value" style={{ lineHeight: 1.5, marginBottom: '10px' }}>
                  {address}
                </div>
                {/* Google Maps Button */}
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-primary"
                  style={{
                    backgroundColor: '#4285F4',
                    borderColor: '#3367D6',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 700,
                  }}
                  aria-label="Open store address in Google Maps"
                >
                  <span style={{ fontSize: '1.1rem' }}>🗺️</span>
                  <span>Open in Google Maps</span>
                </a>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">⏰</div>
              <div>
                <div className="contact-label">Opening Hours</div>
                <div className="contact-value">
                  {settings.hours || '10 AM to 8 PM (Sunday closed)'}
                </div>
              </div>
            </div>

            {settings.phone && (
              <div className="contact-item">
                <div className="contact-icon">📞</div>
                <div>
                  <div className="contact-label">Phone Support (Calling)</div>
                  <div className="contact-value">
                    <a href={`tel:${normalizePhone(settings.phone)}`} style={{ color: 'var(--amazon-blue)' }}>
                      {settings.phone}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {settings.email && (
              <div className="contact-item">
                <div className="contact-icon">✉️</div>
                <div>
                  <div className="contact-label">Email Inquiries</div>
                  <div className="contact-value">
                    <a href={`mailto:${settings.email}`} style={{ color: 'var(--amazon-blue)' }}>
                      {settings.email}
                    </a>
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a
                href={contactWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
                style={{ width: '100%', padding: '14px 20px', fontSize: '1rem' }}
              >
                <span>Chat on WhatsApp (+{normalizePhone(whatsappNumber)})</span>
              </a>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
                style={{ width: '100%', padding: '12px 20px', fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <span>📍 Get Turn-by-Turn Navigation</span>
              </a>
            </div>
          </div>

          {/* Right Column: In-Store Guidance & Metro Transit Tips */}
          <div className="contact-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '24px' }}>
              Directions & Store Visiting Guide
            </h2>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                🚇 Metro & Transit Landmark
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', lineHeight: 1.55 }}>
                Located at <strong>Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, 110092</strong>. Conveniently accessible via the Pink Line Metro (East Vinod Nagar - Mayur Vihar II Metro Station).
              </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                Can I test the laptop before buying?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', lineHeight: 1.55 }}>
                Absolutely! We encourage all customers to visit our store, run software benchmarks, check screen angles, test keyboard typing, and inspect battery health before making any decision.
              </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                Do I need an appointment for laptop repairs?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', lineHeight: 1.55 }}>
                Walk-ins are always welcome during business hours (10 AM to 8 PM). For quick screen replacements, RAM upgrades, or SSD installation, messaging us 30 minutes in advance helps us prepare the exact replacement parts for zero waiting time.
              </p>
            </div>

            <div
              style={{
                marginTop: 'auto',
                padding: '16px',
                backgroundColor: 'var(--accent-light)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(227, 100, 20, 0.2)',
              }}
            >
              <p style={{ fontSize: '0.875rem', color: 'var(--accent-hover)', fontWeight: 600 }}>
                💡 Tip: Tap the <strong>&quot;Open in Google Maps&quot;</strong> button above to launch Google Maps with real-time transit directions and arrival time directly to our shop.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
