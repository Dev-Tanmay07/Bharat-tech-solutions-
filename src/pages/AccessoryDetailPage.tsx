import { useEffect, useState } from 'react';
import { Cpu, MessageCircle, Phone } from 'lucide-react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { AccessoryCard } from '../components/AccessoryCard';
import { calculateDiscountPercent, formatINR } from '../utils/catalog';
import { buildAccessoryWhatsAppUrl } from '../utils/whatsapp';

export function AccessoryDetailPage({ slug }: { slug: string }) {
  const { accessories, settings, loading } = useStore();
  const accessory = accessories.find((a) => a.slug === slug);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    setSelectedIdx(0);
  }, [slug]);

  useEffect(() => {
    if (!accessory) return;
    applyPageSeo({
      title: `${accessory.name} — Bharat Tech Solutions`,
      description: accessory.description,
    });
  }, [accessory]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-[460px] animate-pulse rounded-2xl border border-[#E5E5E5] bg-white" />
      </div>
    );
  }

  if (!accessory) {
    return (
      <div className="mx-auto max-w-[1360px] px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#171717]">Accessory Not Found</h1>
        <Link
          to="/accessories"
          className="inline-flex rounded-lg bg-[#17191C] px-6 py-3 text-sm font-semibold text-white"
        >
          Back to Accessories
        </Link>
      </div>
    );
  }

  const activeImage = accessory.images[selectedIdx] || accessory.images[0];
  const discount = calculateDiscountPercent(accessory.original_price, accessory.selling_price);
  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/accessories/${accessory.slug}`
      : `https://bharattechsolutions.in/accessories/${accessory.slug}`;
  const whatsappUrl = buildAccessoryWhatsAppUrl(accessory, productUrl, settings.whatsapp_number);
  const related = accessories.filter((a) => a.id !== accessory.id).slice(0, 3);

  return (
    <div className="bg-[#F5F4F0] pb-20">
      <div className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-4 sm:px-6 lg:px-8 text-xs text-[#777777] flex items-center gap-2">
          <Link to="/" className="hover:text-[#171717]">Home</Link>
          <span>/</span>
          <Link to="/accessories" className="hover:text-[#171717]">Accessories</Link>
          <span>/</span>
          <span className="text-[#171717] font-medium truncate">{accessory.name}</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white aspect-[4/3]">
              {activeImage ? (
                <img
                  src={activeImage.url}
                  alt={activeImage.alt_text || accessory.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-[#F5F4F0] text-[#777777]">
                  <Cpu className="h-12 w-12" />
                </div>
              )}
            </div>
            {accessory.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {accessory.images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedIdx(i)}
                    className={`overflow-hidden rounded-xl border aspect-[4/3] ${
                      i === selectedIdx ? 'border-[#17191C]' : 'border-[#E5E5E5]'
                    }`}
                  >
                    <img src={img.url} alt={img.alt_text} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-5">
              <div>
                <p className="text-xs text-[#777777]">
                  {accessory.brand} · {accessory.category_name} · SKU <span className="font-mono-num">{accessory.sku}</span>
                </p>
                <h1 className="mt-2 font-display text-2xl font-bold text-[#171717] sm:text-3xl">
                  {accessory.name}
                </h1>
              </div>

              <div className="border-y border-[#E5E5E5] py-4 flex items-baseline gap-3 flex-wrap">
                <span className="font-mono-num text-3xl font-bold text-[#171717]">
                  {formatINR(accessory.selling_price)}
                </span>
                {accessory.original_price > accessory.selling_price && (
                  <span className="font-mono-num text-sm text-[#777777] line-through">
                    {formatINR(accessory.original_price)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="font-mono-num text-xs font-semibold text-[#8A6D46]">
                    Save {discount}%
                  </span>
                )}
                <span className="ml-auto text-xs font-semibold text-[#171717]">
                  {accessory.stock_status}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#171717]">{accessory.description}</p>

              {Object.keys(accessory.specifications).length > 0 && (
                <div className="border-t border-[#E5E5E5] pt-4">
                  <h2 className="font-display text-sm font-bold text-[#171717] mb-3">
                    Specifications
                  </h2>
                  <dl className="divide-y divide-[#E5E5E5]">
                    {Object.entries(accessory.specifications).map(([key, value]) => (
                      <div key={key} className="grid grid-cols-3 gap-3 py-2 text-xs">
                        <dt className="font-semibold text-[#777777]">{key}</dt>
                        <dd className="col-span-2 text-[#171717]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="space-y-2.5 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#17191C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#22252A]"
                >
                  <MessageCircle className="h-4 w-4 text-[#C4A47C]" />
                  <span>WhatsApp Enquiry</span>
                </a>
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-6 py-2.5 text-xs font-semibold text-[#171717] hover:bg-[#F5F4F0]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call {settings.phone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold text-[#171717]">More Accessories</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6">
              {related.map((item) => (
                <AccessoryCard key={item.id} accessory={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
