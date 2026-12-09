import { useEffect, useMemo, useState } from 'react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { AccessoryCard } from '../components/AccessoryCard';

export function AccessoriesPage() {
  const { accessories, categories, loading } = useStore();
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    applyPageSeo({
      title: 'Laptop Accessories — Chargers, SSDs, RAM, Hubs & Mice | Bharat Tech Solutions',
      description:
        'Explore quality-tested laptop chargers, batteries, NVMe SSDs, DDR4/DDR5 RAM, USB-C hubs, wireless mice, stands, and bags at Bharat Tech Solutions.',
    });
  }, []);

  const accessoryCategories = categories.filter((c) => c.type === 'accessory');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accessories.filter((item) => {
      if (selectedCategorySlug && item.category_slug !== selectedCategorySlug) return false;
      if (q) {
        const hay = `${item.name} ${item.brand} ${item.sku} ${item.category_name} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [accessories, selectedCategorySlug, search]);

  return (
    <div className="bg-[#F5F4F0] min-h-[75vh]">
      <div className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-[#777777]">
            <Link to="/" className="hover:text-[#171717]">Home</Link>
            <span>/</span>
            <span className="text-[#171717] font-medium">Accessories</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#171717] sm:text-4xl">
            Laptop Accessories &amp; Upgrades
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777]">
            Original-grade chargers, OEM batteries, NVMe SSDs, SODIMM RAM, ergonomic stands, and USB-C hubs—available for direct store pickup and WhatsApp enquiry.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Category Selector & Search */}
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chargers, SSDs, RAM, hubs, SKU..."
              aria-label="Search accessories"
              className="w-full max-w-md rounded-lg border border-[#E5E5E5] bg-[#F5F4F0]/50 px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#17191C] focus:outline-none"
            />
            <span className="text-xs text-[#777777]">
              {loading ? (
                'Loading accessories...'
              ) : (
                <>
                  Showing <strong className="font-mono-num text-[#171717]">{filtered.length}</strong> accessories
                </>
              )}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategorySlug('')}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategorySlug === ''
                  ? 'bg-[#17191C] text-white'
                  : 'border border-[#E5E5E5] bg-[#F5F4F0]/60 text-[#171717] hover:bg-[#E5E5E5]'
              }`}
            >
              All Categories
            </button>
            {accessoryCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategorySlug(cat.slug)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategorySlug === cat.slug
                    ? 'bg-[#17191C] text-white'
                    : 'border border-[#E5E5E5] bg-[#F5F4F0]/60 text-[#171717] hover:bg-[#E5E5E5]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            {[1, 2, 3].map((k) => (
              <div key={k} className="h-80 animate-pulse rounded-xl border border-[#E5E5E5] bg-white" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-[#171717]">
              No accessories listed in this filter right now
            </p>
            <p className="text-sm text-[#777777]">
              Looking for a specific laptop charger, OEM battery, or cable? Message us on WhatsApp and our East Vinod Nagar desk will confirm shelf stock.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategorySlug('');
                setSearch('');
              }}
              className="rounded-lg bg-[#17191C] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Show All Accessories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            {filtered.map((acc) => (
              <AccessoryCard key={acc.id} accessory={acc} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
