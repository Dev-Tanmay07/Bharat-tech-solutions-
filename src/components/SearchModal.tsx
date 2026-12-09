import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useRouter } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/catalog';

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { laptops, accessories } = useStore();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedLaptops = laptops
      .filter((l) => {
        if (!q) return l.is_featured;
        return [l.name, l.brand_name, l.model, l.processor, l.ram, l.storage, l.sku]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 5);

    const matchedAccessories = accessories
      .filter((a) => {
        if (!q) return false;
        return [a.name, a.brand, a.sku, a.category_name].join(' ').toLowerCase().includes(q);
      })
      .slice(0, 4);

    return { matchedLaptops, matchedAccessories };
  }, [query, laptops, accessories]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#17191C]/55 px-4 pt-16 backdrop-blur-md sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search inventory"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E5E5E5] px-4 py-3.5">
          <Search className="h-5 w-5 text-[#777777] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search laptops, processors, RAM, accessories, or SKU..."
            className="w-full bg-transparent text-base text-[#171717] placeholder:text-[#777777] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F5F4F0] hover:text-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          <div>
            <p className="mb-2 text-xs font-medium text-[#777777]">
              {query.trim() ? 'Matching Refurbished Laptops' : 'Featured Refurbished Laptops'}
            </p>
            {results.matchedLaptops.length === 0 ? (
              <p className="py-3 text-sm text-[#777777]">No laptops matched your search query.</p>
            ) : (
              <div className="divide-y divide-[#E5E5E5]">
                {results.matchedLaptops.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/laptops/${item.slug}`);
                    }}
                    className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-[#F5F4F0]/60 px-2 rounded-lg"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#171717]">{item.name}</p>
                      <p className="truncate text-xs text-[#777777]">
                        {item.processor} · {item.ram} · {item.storage} · {item.condition}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-num text-sm font-semibold text-[#171717]">
                        {formatINR(item.selling_price)}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#777777]" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {results.matchedAccessories.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-[#777777]">Matching Accessories</p>
              <div className="divide-y divide-[#E5E5E5]">
                {results.matchedAccessories.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/accessories/${acc.slug}`);
                    }}
                    className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-[#F5F4F0]/60 px-2 rounded-lg"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#171717]">{acc.name}</p>
                      <p className="truncate text-xs text-[#777777]">
                        {acc.brand} · {acc.category_name} · {acc.sku}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-num text-sm font-semibold text-[#171717]">
                        {formatINR(acc.selling_price)}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#777777]" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() && (
            <div className="pt-2 border-t border-[#E5E5E5] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const q = encodeURIComponent(query.trim());
                  onClose();
                  navigate(`/laptops?q=${q}`);
                }}
                className="text-xs font-semibold text-[#171717] hover:text-[#C4A47C]"
              >
                View all laptop results →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
