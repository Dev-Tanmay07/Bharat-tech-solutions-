import { useState } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/catalog';

interface SpotlightSlide {
  id: string;
  label: string;
  title: string;
  specs: string;
  priceLabel: string;
  image: string;
  alt: string;
  to: string;
}

export function HeroShowcase() {
  const { laptops } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);

  const featured = laptops.filter((l) => l.is_featured).slice(0, 3);

  const slides: SpotlightSlide[] = [
    {
      id: 'flagship',
      label: 'Flagship Studio',
      title: featured[0]?.name || 'Dell Latitude 5420 Enterprise',
      specs: featured[0]
        ? `${featured[0].processor} · ${featured[0].ram} · ${featured[0].storage}`
        : 'Intel Core i5 11th Gen · 16 GB RAM · 512 GB NVMe SSD',
      priceLabel: featured[0] ? formatINR(featured[0].selling_price) : '₹26,500',
      image: '/src/assets/images/hero_flagship_showcase_1794678809883.jpg',
      alt: 'Anodized space-grey business laptop on dark architectural plinth at Bharat Tech Solutions',
      to: featured[0] ? `/laptops/${featured[0].slug}` : '/laptops',
    },
    ...(featured[1]
      ? [
          {
            id: featured[1].id,
            label: featured[1].brand_name || 'Ultrabook',
            title: featured[1].name,
            specs: `${featured[1].processor} · ${featured[1].ram} · ${featured[1].storage}`,
            priceLabel: formatINR(featured[1].selling_price),
            image: featured[1].images[0]?.url || '/src/assets/images/laptop_workstation_dark_1794677096388.jpg',
            alt: featured[1].name,
            to: `/laptops/${featured[1].slug}`,
          },
        ]
      : []),
    ...(featured[2]
      ? [
          {
            id: featured[2].id,
            label: featured[2].brand_name || 'Pro Series',
            title: featured[2].name,
            specs: `${featured[2].processor} · ${featured[2].ram} · ${featured[2].storage}`,
            priceLabel: formatINR(featured[2].selling_price),
            image: featured[2].images[0]?.url || '/src/assets/images/laptop_ultrabook_silver_1794677097010.jpg',
            alt: featured[2].name,
            to: `/laptops/${featured[2].slug}`,
          },
        ]
      : []),
  ];

  const current = slides[activeIndex] || slides[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#1D2025] shadow-2xl"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121417] sm:aspect-[16/10]">
        <AnimatePresence mode="wait">
          <motion.img
            key={current.id}
            src={current.image}
            alt={current.alt}
            referrerPolicy="no-referrer"
            initial={{ opacity: 0, scale: 1.07 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>

        {/* Subtle gradient scrim for legible glass overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17191C] via-[#17191C]/20 to-transparent"
        />

        {/* One-time subtle studio light sheen across the glass stage on entrance */}
        <motion.div
          aria-hidden="true"
          initial={{ x: '-120%', opacity: 0 }}
          animate={{ x: '150%', opacity: [0, 0.28, 0] }}
          transition={{ duration: 1.15, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        {/* Top subtle verification label + hardware switcher */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 sm:top-4 sm:left-4 sm:right-4 sm:gap-3"
        >
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#17191C]/75 px-2.5 py-1 text-[11px] font-medium text-[#E5E5E5] backdrop-blur-md whitespace-nowrap sm:px-3 sm:py-1.5 sm:text-xs">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#C4A47C]" />
            <span>24-Point Bench Certified</span>
          </span>

          {slides.length > 1 && (
            <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-white/12 bg-[#17191C]/75 p-1 backdrop-blur-md">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    idx === activeIndex
                      ? 'bg-[#C4A47C] text-[#171717]'
                      : 'text-[#B8B8B8] hover:text-white'
                  }`}
                >
                  {slide.label}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Bottom Glass Spec Overlay */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.46, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-x-3 bottom-3 flex flex-col justify-between gap-2.5 rounded-xl border border-white/12 bg-[#17191C]/80 p-3 backdrop-blur-xl sm:inset-x-4 sm:bottom-4 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
        >
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-white sm:text-base">
              {current.title}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[#B8B8B8] sm:text-xs">{current.specs}</p>
          </div>
          <div className="flex items-center justify-between gap-4 shrink-0 sm:justify-end">
            <span className="font-mono-num text-base font-bold text-[#C4A47C]">
              {current.priceLabel}
            </span>
            <Link
              to={current.to}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#F5F4F0] whitespace-nowrap"
            >
              <span>Inspect</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
