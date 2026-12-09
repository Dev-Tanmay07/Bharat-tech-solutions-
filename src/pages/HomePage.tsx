import { useEffect } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { HeroShowcase } from '../components/HeroShowcase';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const TRUST_BADGES = [
  {
    icon: ShieldCheck,
    badge: '24-Point Bench Certified',
    detail: 'CPU stress thermals, SMART NVMe health, and battery cycles tested in-house.',
  },
  {
    icon: Award,
    badge: 'Up to 6-Month Store Warranty',
    detail: 'Documented hardware coverage serviced directly at our New Delhi workshop.',
  },
  {
    icon: Building2,
    badge: 'Physical Store Inspection',
    detail: 'Walk in to test keyboards, displays, and ports in East Vinod Nagar before buying.',
  },
  {
    icon: BadgeCheck,
    badge: 'Verified Grading & GST Invoice',
    detail: 'Transparent Like New, Excellent, and Good grades with authentic serial checks.',
  },
];

export function HomePage() {
  const { settings, liveStatus } = useStore();

  useEffect(() => {
    applyPageSeo({
      title: 'Bharat Tech Solutions — Refurbished Laptops, Accessories & Repair in New Delhi',
      description: settings.hero_subheadline,
    });
  }, [settings.hero_subheadline]);

  const headlineParts = settings.hero_headline
    .split(/(?<=\.)\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const primaryHeadlineLine = headlineParts[0] || settings.hero_headline;
  const secondaryHeadlineLine =
    headlineParts.length > 1 ? headlineParts.slice(1).join(' ') : '';

  return (
    <div className="bg-[#17191C] overflow-x-clip">
      {/* HERO SECTION + TRUST BADGES + NAVIGATION BUTTONS */}
      <section className="relative flex min-h-[calc(100vh-4.25rem)] flex-col justify-center overflow-hidden bg-[#17191C] text-white">
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.05, ease: EASE_OUT_EXPO }}
          className="pointer-events-none absolute -top-40 right-0 h-[540px] w-[540px] rounded-full bg-[#C4A47C]/12 blur-[130px]"
        />

        <div className="relative mx-auto w-full max-w-[1360px] px-4 py-9 sm:px-6 lg:px-8 lg:py-11">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Multi-Layered Editorial Typography, Trust Seal & Navigation CTAs */}
            <div className="min-w-0 lg:col-span-6 space-y-6">
              {/* Layer 1: Store Trust & Live Operating Context */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.04, ease: EASE_OUT_EXPO }}
                className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-[0.015em] text-[#B8B8B8]"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#C4A47C]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>Verified Delhi Hardware Store</span>
                </span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span className="text-[#E5E5E5]">East Vinod Nagar</span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span>
                  Store Status:{' '}
                  <strong
                    className={
                      liveStatus.isOpen
                        ? 'font-semibold text-emerald-400'
                        : 'font-semibold text-[#C4A47C]'
                    }
                  >
                    {liveStatus.statusLabel}
                  </strong>{' '}
                  <span className="font-mono-num text-[#B8B8B8]">
                    ({liveStatus.istTimeFormatted} IST)
                  </span>
                </span>
              </motion.div>

              {/* Layer 2 & 3: Value-Proposition Lead-In + Commanding Two-Layer Display Heading */}
              <motion.div
                initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.75, delay: 0.1, ease: EASE_OUT_EXPO }}
                className="space-y-3"
              >
                <p className="font-display text-xs font-semibold tracking-[0.03em] text-[#E5E5E5]/85 sm:text-sm">
                  Bench-Tested Refurbished Laptops · Genuine Accessories · Chip-Level Repair
                </p>
                <h1 className="font-display text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.03em] text-white text-balance sm:text-[3.35rem] lg:text-[3.45rem] xl:text-[3.85rem]">
                  <span className="block text-white">{primaryHeadlineLine}</span>
                  {secondaryHeadlineLine && (
                    <span className="mt-1 block font-bold text-[#C4A47C]">
                      {secondaryHeadlineLine}
                    </span>
                  )}
                </h1>
              </motion.div>

              {/* Layer 4: Architectural Hairline + Refined, Smaller, High-Contrast Sub-Headline */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.22, ease: EASE_OUT_EXPO }}
                className="space-y-3.5"
              >
                <div aria-hidden="true" className="h-px w-12 bg-[#C4A47C]/55" />
                <p className="max-w-[48ch] text-[15px] leading-[1.68] font-normal tracking-[0.008em] text-[#F5F4F0] sm:text-base">
                  {settings.hero_subheadline}
                </p>
              </motion.div>

              {/* Primary CTAs & Navigation Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.32, ease: EASE_OUT_EXPO }}
                className="space-y-3.5 pt-1"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/laptops"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#C4A47C] px-6 py-2.5 text-sm font-semibold text-[#171717] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4A47C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#17191C] whitespace-nowrap"
                  >
                    <span>Explore Laptops</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={buildGeneralWhatsAppUrl(settings.whatsapp_number)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/6 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4A47C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#17191C] whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C4A47C]" />
                    <span>Contact on WhatsApp</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-0.5 text-xs font-medium">
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4A47C] whitespace-nowrap"
                  >
                    <span>Contact Us</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C4A47C]" />
                  </Link>
                  <Link
                    to="/repair"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[#E5E5E5] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4A47C] whitespace-nowrap"
                  >
                    <span>Laptop Repair</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C4A47C]" />
                  </Link>
                  <Link
                    to="/accessories"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[#E5E5E5] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4A47C] whitespace-nowrap"
                  >
                    <span>Accessories</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C4A47C]" />
                  </Link>
                  <Link
                    to="/rent"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[#E5E5E5] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4A47C] whitespace-nowrap"
                  >
                    <span>Rent a Laptop · Coming Soon</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C4A47C]" />
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Right: Studio Flagship Hardware Stage */}
            <div className="min-w-0 lg:col-span-6">
              <HeroShowcase />
            </div>
          </div>

          {/* Verified Trust Badges Strip */}
          <div className="mt-10 pt-8 relative" aria-label="Bharat Tech Solutions Trust Credentials">
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.85, delay: 0.36, ease: EASE_OUT_EXPO }}
              style={{ transformOrigin: 'left' }}
              className="absolute top-0 inset-x-0 h-px bg-white/12"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_BADGES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.badge}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.44 + idx * 0.07, ease: EASE_OUT_EXPO }}
                    className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#22252A]/55 p-4"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#C4A47C]/30 bg-[#C4A47C]/10 text-[#C4A47C]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">{item.badge}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">{item.detail}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
