import Link from 'next/link';
import { getSettings, waLink } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Laptop Repair Services | Bharat Tech Solutions',
  description: 'Expert chip-level laptop repair services in India. Screen replacement, battery upgrades, SSD speed boost, keyboard replacement, and motherboard servicing.',
};

export default async function RepairPage() {
  const settings = await getSettings();
  const whatsappNumber = settings.whatsapp_number;

  const generalRepairWaLink = waLink(
    whatsappNumber,
    'Hi Bharat Tech Solutions, I need repair assistance for my laptop.\nModel:\nIssue:\nCould you share an estimated repair cost and turnaround time?'
  );

  const services = [
    {
      icon: '🖥️',
      title: 'Screen & Display Replacement',
      desc: 'Fix cracked, flickering, dim, or dead pixel displays. We stock authentic HD, FHD, and 4K IPS panels for Dell, HP, Lenovo, Asus, and Acer with same-day installation.',
      meta: 'Turnaround: 1–3 Hours',
      prefill: 'Hi Bharat Tech Solutions, I need a Screen Replacement for my laptop. Please provide a quote.',
    },
    {
      icon: '⌨️',
      title: 'Keyboard & Touchpad Repair',
      desc: 'Replace missing keys, non-responsive keyboards, sticky trackpads, or liquid-damaged keys. Backlit and spill-resistant replacement options available.',
      meta: 'Turnaround: Same Day',
      prefill: 'Hi Bharat Tech Solutions, I need Keyboard or Touchpad repair for my laptop.',
    },
    {
      icon: '🔋',
      title: 'Battery & Charging Port Servicing',
      desc: 'Restore full portability with high-capacity Grade-A OEM replacement batteries, DC power jack welding, and fast-charging USB-C port repairs.',
      meta: 'Turnaround: 2–4 Hours',
      prefill: 'Hi Bharat Tech Solutions, my laptop has a battery/charging problem. Can you help?',
    },
    {
      icon: '⚡',
      title: 'Slow Laptop Speed Upgrade',
      desc: 'Supercharge an aging slow laptop with high-speed NVMe/SATA SSDs and RAM expansion (8GB/16GB/32GB). Experience up to 10x faster boot and app loading speeds.',
      meta: 'Turnaround: 60 Minutes',
      prefill: 'Hi Bharat Tech Solutions, I want to upgrade my slow laptop with an SSD and more RAM.',
    },
    {
      icon: '💾',
      title: 'Windows & Software Troubleshooting',
      desc: 'Clean installation of genuine Windows 10/11 Pro, complete virus and malware removal, driver troubleshooting, data backup, and system optimization.',
      meta: 'Turnaround: 2–4 Hours',
      prefill: 'Hi Bharat Tech Solutions, I need Windows installation or software troubleshooting support.',
    },
    {
      icon: '🔬',
      title: 'Chip-Level Motherboard Repair',
      desc: 'Advanced motherboard diagnostics, short-circuit troubleshooting, BIOS reprogramming, thermal heat sink servicing, and graphics chip reballing.',
      meta: 'Turnaround: 24–48 Hours',
      prefill: 'Hi Bharat Tech Solutions, my laptop is completely dead / has a motherboard issue. Can I send it for diagnosis?',
    },
  ];

  return (
    <div className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Professional Lab & Workshop</span>
          <h1 className="section-title">Expert Laptop Repair Services</h1>
          <p className="section-desc">
            Fast, transparent, and affordable repair solutions. Free initial diagnostic consultation with certified technicians.
          </p>
        </div>

        {/* 6 Services Grid */}
        <div className="repair-grid" style={{ marginBottom: '48px' }}>
          {services.map((svc, idx) => {
            const cardWaLink = waLink(whatsappNumber, svc.prefill);
            return (
              <div key={idx} className="repair-card">
                <div className="repair-icon">{svc.icon}</div>
                <h2 className="repair-card-title">{svc.title}</h2>
                <p className="repair-card-desc">{svc.desc}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span className="repair-meta">{svc.meta}</span>
                  <a
                    href={cardWaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    Inquire
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Big WhatsApp CTA Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0f4c5c, #1e293b)',
            borderRadius: 'var(--radius-lg)',
            padding: '48px 32px',
            color: '#ffffff',
            textAlign: 'center',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <span
            style={{
              fontSize: '2.5rem',
              display: 'block',
              marginBottom: '12px',
            }}
          >
            🔧💬
          </span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', marginBottom: '12px' }}>
            Need a Quick Diagnostic or Price Estimate?
          </h2>
          <p
            style={{
              color: '#cbd5e1',
              maxWidth: '600px',
              margin: '0 auto 28px auto',
              fontSize: '1.05rem',
              lineHeight: 1.6,
            }}
          >
            Tell us your laptop model and the issue you are facing. We will provide an upfront cost estimate and repair timeline immediately on WhatsApp.
          </p>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href={generalRepairWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              style={{ padding: '16px 32px', fontSize: '1.1rem' }}
            >
              <span>Chat With Repair Technician</span>
            </a>
            <Link href="/contact" className="btn btn-outline" style={{ color: '#ffffff', borderColor: '#ffffff', padding: '16px 28px' }}>
              Visit Our Shop
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
