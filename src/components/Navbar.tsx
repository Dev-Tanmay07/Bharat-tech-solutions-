import { useState } from 'react';
import { Menu, MessageCircle, Search, X } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { SearchModal } from './SearchModal';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Laptops', to: '/laptops' },
  { label: 'Accessories', to: '/accessories' },
  { label: 'Laptop Repair', to: '/repair' },
  { label: 'Rent a Laptop · Soon', to: '/rent' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

export function Navbar() {
  const { pathname } = useRouter();
  const { settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E5E5E5] glass-nav transition-colors">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="font-display text-sm font-bold tracking-[0.06em] text-[#171717] whitespace-nowrap shrink-0 sm:text-base"
          >
            BHARAT TECH SOLUTIONS
          </Link>

          {/* Zone 2: Clean single-line typography navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    active ? 'text-[#171717]' : 'text-[#777777] hover:text-[#171717]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#17191C]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Search & WhatsApp Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search laptops and accessories"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white/80 text-[#171717] transition-colors hover:bg-[#17191C] hover:text-white"
            >
              <Search className="h-4 w-4" />
            </button>

            <a
              href={buildGeneralWhatsAppUrl(settings.whatsapp_number)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact Bharat Tech Solutions on WhatsApp"
              className="hidden sm:inline-flex h-10 items-center gap-2 rounded-lg bg-[#17191C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#22252A] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4 text-[#C4A47C]" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white/80 text-[#171717] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <div
            className="fixed inset-0 bg-[#17191C]/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4">
              <span className="font-display text-sm font-bold tracking-wider text-[#171717]">
                BHARAT TECH SOLUTIONS
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5E5E5] text-[#171717]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-lg px-4 text-base font-medium transition-colors ${
                      active
                        ? 'bg-[#17191C] text-white'
                        : 'text-[#171717] hover:bg-[#F5F4F0]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-[#E5E5E5] p-4 space-y-2">
              <a
                href={buildGeneralWhatsAppUrl(settings.whatsapp_number)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#17191C] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4 text-[#C4A47C]" />
                <span>Message on WhatsApp</span>
              </a>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#E5E5E5] px-4 py-2.5 text-sm font-medium text-[#171717]"
              >
                Call {settings.phone}
              </a>
            </div>
          </div>
        </div>
      )}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
