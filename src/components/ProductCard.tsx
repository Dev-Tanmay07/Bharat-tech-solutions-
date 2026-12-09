import { useState } from 'react';
import { Laptop, MessageCircle } from 'lucide-react';
import { Link } from '../lib/router';
import { useStore } from '../context/StoreContext';
import type { LaptopProduct } from '../types/domain';
import { calculateDiscountPercent, formatINR } from '../utils/catalog';
import { buildLaptopWhatsAppUrl } from '../utils/whatsapp';

export function ProductCard({ laptop }: { laptop: LaptopProduct }) {
  const { settings } = useStore();
  const [imgError, setImgError] = useState(false);

  const primaryImage = laptop.images.find((i) => i.is_primary) || laptop.images[0];
  const discount = calculateDiscountPercent(laptop.original_price, laptop.selling_price);
  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/laptops/${laptop.slug}`
      : `https://bharattechsolutions.in/laptops/${laptop.slug}`;
  const whatsappUrl = buildLaptopWhatsAppUrl(laptop, productUrl, settings.whatsapp_number);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E5E5] bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/laptops/${laptop.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#F5F4F0]">
        {primaryImage && !imgError ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt_text || laptop.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#E5E5E5] p-4 text-center">
            <Laptop className="h-10 w-10 text-[#777777]" />
            <span className="mt-2 text-xs font-medium text-[#777777]">{laptop.model}</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {/* Unboxed clean metadata line (zero-pill discipline) */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#777777]">
          <span className="truncate font-medium text-[#171717]">
            {laptop.brand_name} · {laptop.condition}
          </span>
          <span
            className={`shrink-0 font-medium ${
              laptop.stock_status === 'Out of Stock'
                ? 'text-red-700'
                : laptop.stock_status === 'Low Stock'
                  ? 'text-amber-700'
                  : 'text-[#171717]'
            }`}
          >
            {laptop.stock_status}
          </span>
        </div>

        <Link to={`/laptops/${laptop.slug}`} className="mt-1.5 block">
          <h3 className="font-display text-base font-semibold leading-snug text-[#171717] transition-colors group-hover:text-[#777777] line-clamp-2">
            {laptop.name}
          </h3>
        </Link>

        {/* Key Specs */}
        <p className="mt-2 text-xs leading-relaxed text-[#777777] line-clamp-2">
          {laptop.processor} · {laptop.ram} · {laptop.storage}
        </p>
        <p className="mt-1 text-xs text-[#777777]">{laptop.warranty}</p>

        {/* Pricing Block */}
        <div className="mt-4 pt-3 border-t border-[#E5E5E5] flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-mono-num text-lg font-bold text-[#171717]">
              {formatINR(laptop.selling_price)}
            </span>
            {laptop.original_price > laptop.selling_price && (
              <span className="font-mono-num text-xs text-[#777777] line-through">
                {formatINR(laptop.original_price)}
              </span>
            )}
          </div>
          {discount > 0 && (
            <span className="font-mono-num text-xs font-semibold text-[#8A6D46]">
              Save {discount}%
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            to={`/laptops/${laptop.slug}`}
            className="flex min-h-[40px] items-center justify-center rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#F5F4F0] whitespace-nowrap"
          >
            View Details
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp enquiry for ${laptop.name}`}
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#17191C] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#22252A] whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#C4A47C]" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
