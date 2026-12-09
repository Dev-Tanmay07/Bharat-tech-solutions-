import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function Footer() {
  const { settings, liveStatus } = useStore();

  return (
    <footer className="bg-[#17191C] text-[#F5F4F0] border-t border-[#22252A]">
      <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Address */}
          <div className="space-y-4">
            <h2 className="font-display text-base font-bold tracking-[0.06em] text-white">
              BHARAT TECH SOLUTIONS
            </h2>
            <p className="text-sm leading-relaxed text-[#B8B8B8]">
              {settings.footer_tagline}
            </p>
            <div className="space-y-2 pt-1 text-sm text-[#B8B8B8]">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A47C]" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C4A47C]" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="font-mono-num hover:text-white transition-colors"
                >
                  {settings.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#C4A47C]" />
                <a
                  href={buildGeneralWhatsAppUrl(settings.whatsapp_number)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-num hover:text-white transition-colors"
                >
                  WhatsApp: {settings.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8B8B8]">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/laptops" className="hover:text-white transition-colors">Laptops</Link></li>
              <li><Link to="/accessories" className="hover:text-white transition-colors">Accessories</Link></li>
              <li><Link to="/repair" className="hover:text-white transition-colors">Laptop Repair</Link></li>
              <li><Link to="/rent" className="hover:text-white transition-colors">Rent a Laptop — Coming Soon</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Column 3: Policies & Help */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Policies &amp; Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8B8B8]">
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-white transition-colors">Terms and Conditions</Link></li>
              <li><Link to="/warranty-policy" className="hover:text-white transition-colors">Warranty Policy</Link></li>
              <li><Link to="/return-and-refund-policy" className="hover:text-white transition-colors">Return and Refund Policy</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">Frequently Asked Questions</Link></li>
            </ul>
          </div>

          {/* Column 4: Business Hours & Live Status */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold text-white">Business Hours</h3>
            <div className="rounded-xl border border-[#22252A] bg-[#22252A]/60 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#B8B8B8]">Current Status (IST)</span>
                <span
                  className={`font-semibold ${
                    liveStatus.isOpen ? 'text-emerald-400' : 'text-[#C4A47C]'
                  }`}
                >
                  {liveStatus.statusLabel}
                </span>
              </div>
              <p className="text-xs text-[#B8B8B8]">{liveStatus.detailMessage}</p>
              <div className="border-t border-white/10 pt-2.5 text-xs text-[#B8B8B8] space-y-1">
                <p>Monday–Saturday: 11:00 AM – 7:00 PM</p>
                <p>Sunday: CLOSED</p>
              </div>
              <a
                href={settings.directions_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block pt-1 text-xs font-semibold text-[#C4A47C] hover:underline"
              >
                Get Directions on Google Maps →
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#22252A] pt-6 text-xs text-[#777777] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Bharat Tech Solutions. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>New Delhi, India</span>
            <Link to="/admin" className="hover:text-[#B8B8B8] transition-colors">
              Staff Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
