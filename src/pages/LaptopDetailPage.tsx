import { useEffect, useState } from 'react';
import { Laptop, MessageCircle, Phone, ShieldCheck, ZoomIn, X } from 'lucide-react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { CONDITION_DESCRIPTIONS } from '../utils/constants';
import { calculateDiscountPercent, formatINR } from '../utils/catalog';
import { buildLaptopWhatsAppUrl } from '../utils/whatsapp';

export function LaptopDetailPage({ slug }: { slug: string }) {
  const { laptops, settings, loading } = useStore();
  const laptop = laptops.find((l) => l.slug === slug);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setZoomOpen(false);
  }, [slug]);

  useEffect(() => {
    if (!laptop) return;
    applyPageSeo({
      title: `${laptop.name} (${laptop.condition}) — Bharat Tech Solutions`,
      description: `${laptop.name} · ${laptop.processor}, ${laptop.ram}, ${laptop.storage}. Refurbished in ${laptop.condition} condition with ${laptop.warranty}.`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: laptop.name,
        sku: laptop.sku,
        brand: { '@type': 'Brand', name: laptop.brand_name || 'Refurbished' },
        description: laptop.short_description || laptop.full_description,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: laptop.selling_price,
          availability:
            laptop.stock_status === 'Out of Stock'
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
        },
      },
    });
  }, [laptop]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-[520px] animate-pulse rounded-2xl border border-[#E5E5E5] bg-white" />
      </div>
    );
  }

  if (!laptop) {
    return (
      <div className="mx-auto max-w-[1360px] px-4 py-20 text-center sm:px-6 lg:px-8 space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#171717]">Laptop Not Found</h1>
        <p className="text-sm text-[#777777]">
          This unit may have been sold or unpublished from live stock.
        </p>
        <Link
          to="/laptops"
          className="inline-flex rounded-lg bg-[#17191C] px-6 py-3 text-sm font-semibold text-white"
        >
          Browse Available Laptops
        </Link>
      </div>
    );
  }

  const images = laptop.images.length > 0 ? laptop.images : [];
  const activeImg = images[selectedImageIdx] || images[0];
  const discount = calculateDiscountPercent(laptop.original_price, laptop.selling_price);
  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/laptops/${laptop.slug}`
      : `https://bharattechsolutions.in/laptops/${laptop.slug}`;
  const whatsappUrl = buildLaptopWhatsAppUrl(laptop, productUrl, settings.whatsapp_number);
  const conditionInfo = CONDITION_DESCRIPTIONS[laptop.condition];
  const related = laptops
    .filter((l) => l.id !== laptop.id && (l.category_id === laptop.category_id || l.brand_id === laptop.brand_id))
    .slice(0, 3);

  const specRows: Array<[string, string]> = [
    ['Brand', laptop.brand_name || '—'],
    ['Model', laptop.model],
    ['SKU', laptop.sku],
    ['Processor', laptop.processor],
    ['RAM', laptop.ram],
    ['Storage', laptop.storage],
    ['Graphics', laptop.graphics],
    ['Display Size', laptop.display_size],
    ['Screen Resolution', laptop.screen_resolution],
    ['Battery Information', laptop.battery_info],
    ['Operating System', laptop.operating_system],
    ['Condition Grade', laptop.condition],
    ['Warranty', laptop.warranty],
    ['Included Accessories', laptop.included_accessories],
  ];

  return (
    <div className="bg-[#F5F4F0] pb-20">
      <div className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#777777]">
            <Link to="/" className="hover:text-[#171717]">Home</Link>
            <span>/</span>
            <Link to="/laptops" className="hover:text-[#171717]">Laptops</Link>
            {laptop.brand_slug && (
              <>
                <span>/</span>
                <Link to={`/laptops/brand/${laptop.brand_slug}`} className="hover:text-[#171717]">
                  {laptop.brand_name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-[#171717] font-medium truncate">{laptop.name}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Multi-Image Gallery with Zoom */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
              {activeImg ? (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom laptop image"
                  className="group relative block w-full aspect-[4/3] overflow-hidden"
                >
                  <img
                    src={activeImg.url}
                    alt={activeImg.alt_text || laptop.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-lg bg-[#17191C]/85 px-3 py-1.5 text-xs font-medium text-white">
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span>Click to Zoom</span>
                  </span>
                </button>
              ) : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center bg-[#F5F4F0] text-[#777777]">
                  <Laptop className="h-14 w-14" />
                  <span className="mt-2 text-sm">{laptop.model}</span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`overflow-hidden rounded-xl border bg-white aspect-[4/3] transition-all ${
                      idx === selectedImageIdx
                        ? 'border-[#17191C] ring-2 ring-[#17191C]/20'
                        : 'border-[#E5E5E5] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.alt_text || `${laptop.name} angle ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Contiguous Product Enquiry Module */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-[#777777]">
                  <span className="font-semibold text-[#171717]">
                    {laptop.brand_name} · {laptop.model}
                  </span>
                  <span className="font-mono-num">SKU: {laptop.sku}</span>
                </div>
                <h1 className="font-display text-2xl font-bold text-[#171717] sm:text-3xl">
                  {laptop.name}
                </h1>
                <p className="text-sm leading-relaxed text-[#777777]">
                  {laptop.short_description}
                </p>
              </div>

              <div className="border-y border-[#E5E5E5] py-5 space-y-2">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="font-mono-num text-3xl font-bold text-[#171717]">
                    {formatINR(laptop.selling_price)}
                  </span>
                  {laptop.original_price > laptop.selling_price && (
                    <span className="font-mono-num text-base text-[#777777] line-through">
                      {formatINR(laptop.original_price)}
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="font-mono-num text-sm font-semibold text-[#8A6D46]">
                      {discount}% Off Original MRP
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-semibold text-[#171717]">
                    Availability: {laptop.stock_status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#777777]">Condition: {laptop.condition}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#777777]">{laptop.warranty}</span>
                </div>
              </div>

              <div className="space-y-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#17191C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#22252A]"
                >
                  <MessageCircle className="h-4 w-4 text-[#C4A47C]" />
                  <span>WhatsApp Enquiry</span>
                </a>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-semibold text-[#171717] hover:bg-[#F5F4F0]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call Now</span>
                  </a>
                  <a
                    href="#specifications"
                    className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-semibold text-[#171717] hover:bg-[#F5F4F0]"
                  >
                    View Specifications
                  </a>
                </div>
                <p className="text-xs leading-relaxed text-[#777777]">
                  Clicking WhatsApp Enquiry opens WhatsApp with this laptop&apos;s SKU, price, condition, and link prefilled—you review and press send in WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full Description & Condition Grade Clarity */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#171717]">Overview &amp; Verification</h2>
              <p className="text-sm leading-relaxed text-[#171717] whitespace-pre-line">
                {laptop.full_description}
              </p>
            </section>

            <section id="specifications" className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-[#171717] mb-5">
                Verified Technical Specifications
              </h2>
              <div className="divide-y divide-[#E5E5E5]">
                {specRows.map(([label, val]) => (
                  <div key={label} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                    <dt className="text-xs font-semibold text-[#777777]">{label}</dt>
                    <dd className="text-sm font-medium text-[#171717] sm:col-span-2">{val || '—'}</dd>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#8A6D46]" />
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  Condition Grade: {laptop.condition}
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[#171717]">{conditionInfo.summary}</p>
              <div className="space-y-2 border-t border-[#E5E5E5] pt-4 text-xs text-[#777777]">
                <p>
                  <strong className="text-[#171717]">Cosmetic Standard:</strong> {conditionInfo.cosmetic}
                </p>
                <p>
                  <strong className="text-[#171717]">Functional Standard:</strong> {conditionInfo.testing}
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-3">
              <h3 className="font-display text-base font-bold text-[#171717]">Condition Grade Guide</h3>
              <div className="space-y-3 text-xs text-[#777777]">
                {(['Like New', 'Excellent', 'Good', 'Fair'] as const).map((grade) => (
                  <div
                    key={grade}
                    className={`rounded-lg border p-3 ${
                      laptop.condition === grade
                        ? 'border-[#17191C] bg-[#F5F4F0]'
                        : 'border-[#E5E5E5] bg-white'
                    }`}
                  >
                    <p className="font-semibold text-[#171717]">{grade}</p>
                    <p className="mt-0.5 leading-relaxed">{CONDITION_DESCRIPTIONS[grade].summary}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold text-[#171717]">
              Related Refurbished Laptops
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} laptop={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Image Zoom Lightbox */}
      {zoomOpen && activeImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191C]/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed laptop photo"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom view"
            className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={activeImg.url}
            alt={activeImg.alt_text || laptop.name}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
