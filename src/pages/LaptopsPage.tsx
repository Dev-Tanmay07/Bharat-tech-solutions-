import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import {
  EMPTY_LAPTOP_FILTERS,
  filterAndSortLaptops,
  type LaptopFilterState,
  type LaptopSortOption,
} from '../utils/catalog';
import type { ConditionGrade } from '../types/domain';

export function LaptopsPage({
  brandSlugParam,
  categorySlugParam,
}: {
  brandSlugParam?: string;
  categorySlugParam?: string;
}) {
  const { laptops, brands, categories, loading } = useStore();
  const { search } = useRouter();

  const initialQuery = useMemo(() => new URLSearchParams(search), [search]);
  const initialSort = (initialQuery.get('sort') as LaptopSortOption) || 'featured';
  const initialSearch = initialQuery.get('q') || '';

  const [filters, setFilters] = useState<LaptopFilterState>({
    ...EMPTY_LAPTOP_FILTERS,
    brandSlug: brandSlugParam || '',
    categorySlug: categorySlugParam || '',
    search: initialSearch,
  });
  const [sortBy, setSortBy] = useState<LaptopSortOption>(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync route params into filters when navigating between brand/category routes
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      brandSlug: brandSlugParam || '',
      categorySlug: categorySlugParam || '',
    }));
  }, [brandSlugParam, categorySlugParam]);

  const activeBrand = brands.find((b) => b.slug === filters.brandSlug);
  const laptopCategories = categories.filter((c) => c.type === 'laptop');
  const activeCategory = laptopCategories.find((c) => c.slug === filters.categorySlug);

  const pageHeading = activeBrand
    ? `${activeBrand.name} Refurbished Laptops`
    : activeCategory
      ? activeCategory.name
      : 'Refurbished Laptops';

  useEffect(() => {
    applyPageSeo({
      title: `${pageHeading} — Bharat Tech Solutions`,
      description: `Browse quality-tested ${pageHeading.toLowerCase()} with transparent specifications, store warranty, and direct WhatsApp enquiry at Bharat Tech Solutions, New Delhi.`,
    });
  }, [pageHeading]);

  // Unique facet options derived from live inventory
  const facetOptions = useMemo(() => {
    const rams = Array.from(new Set(laptops.map((l) => l.ram))).sort();
    const storages = Array.from(new Set(laptops.map((l) => l.storage))).sort();
    const displays = Array.from(new Set(laptops.map((l) => l.display_size))).sort();
    const warranties = Array.from(new Set(laptops.map((l) => l.warranty))).sort();
    return { rams, storages, displays, warranties };
  }, [laptops]);

  const filteredLaptops = useMemo(
    () => filterAndSortLaptops(laptops, filters, sortBy),
    [laptops, filters, sortBy],
  );

  const resetFilters = () => {
    setFilters({
      ...EMPTY_LAPTOP_FILTERS,
      brandSlug: brandSlugParam || '',
      categorySlug: categorySlugParam || '',
    });
  };

  const FilterControls = (
    <div className="space-y-5">
      <div>
        <label htmlFor="laptop-search" className="block text-xs font-semibold text-[#171717]">
          Search Model / CPU / SKU
        </label>
        <input
          id="laptop-search"
          type="text"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          placeholder="e.g. Latitude, i7, 16 GB..."
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm text-[#171717] focus:border-[#17191C] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="filter-brand" className="block text-xs font-semibold text-[#171717]">
          Brand
        </label>
        <select
          id="filter-brand"
          value={filters.brandSlug}
          onChange={(e) => setFilters((f) => ({ ...f, brandSlug: e.target.value }))}
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm text-[#171717]"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-category" className="block text-xs font-semibold text-[#171717]">
          Category
        </label>
        <select
          id="filter-category"
          value={filters.categorySlug}
          onChange={(e) => setFilters((f) => ({ ...f, categorySlug: e.target.value }))}
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm text-[#171717]"
        >
          <option value="">All Categories</option>
          {laptopCategories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#171717]">Price Range (INR)</label>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            aria-label="Minimum price"
            value={filters.minPrice ?? ''}
            onChange={(e) =>
              setFilters((f) => ({ ...f, minPrice: e.target.value ? Number(e.target.value) : null }))
            }
            className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm font-mono-num"
          />
          <input
            type="number"
            placeholder="Max ₹"
            aria-label="Maximum price"
            value={filters.maxPrice ?? ''}
            onChange={(e) =>
              setFilters((f) => ({ ...f, maxPrice: e.target.value ? Number(e.target.value) : null }))
            }
            className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm font-mono-num"
          />
        </div>
      </div>

      <div>
        <label htmlFor="filter-processor" className="block text-xs font-semibold text-[#171717]">
          Processor
        </label>
        <select
          id="filter-processor"
          value={filters.processor}
          onChange={(e) => setFilters((f) => ({ ...f, processor: e.target.value }))}
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
        >
          <option value="">Any Processor</option>
          <option value="Core i5">Intel Core i5</option>
          <option value="Core i7">Intel Core i7</option>
          <option value="Apple M1">Apple M1</option>
          <option value="Ryzen">AMD Ryzen</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-ram" className="block text-xs font-semibold text-[#171717]">
          RAM
        </label>
        <select
          id="filter-ram"
          value={filters.ram}
          onChange={(e) => setFilters((f) => ({ ...f, ram: e.target.value }))}
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
        >
          <option value="">Any RAM</option>
          {facetOptions.rams.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-storage" className="block text-xs font-semibold text-[#171717]">
          Storage
        </label>
        <select
          id="filter-storage"
          value={filters.storage}
          onChange={(e) => setFilters((f) => ({ ...f, storage: e.target.value }))}
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
        >
          <option value="">Any Storage</option>
          {facetOptions.storages.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-graphics" className="block text-xs font-semibold text-[#171717]">
          Graphics
        </label>
        <select
          id="filter-graphics"
          value={filters.graphics}
          onChange={(e) => setFilters((f) => ({ ...f, graphics: e.target.value }))}
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
        >
          <option value="">Any Graphics</option>
          <option value="NVIDIA">NVIDIA Dedicated GPU</option>
          <option value="Iris">Intel Iris Xe</option>
          <option value="Apple">Apple GPU</option>
          <option value="Radeon">AMD Radeon</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-display" className="block text-xs font-semibold text-[#171717]">
          Display Size
        </label>
        <select
          id="filter-display"
          value={filters.displaySize}
          onChange={(e) => setFilters((f) => ({ ...f, displaySize: e.target.value }))}
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
        >
          <option value="">Any Display</option>
          {facetOptions.displays.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-condition" className="block text-xs font-semibold text-[#171717]">
          Condition
        </label>
        <select
          id="filter-condition"
          value={filters.condition}
          onChange={(e) =>
            setFilters((f) => ({ ...f, condition: e.target.value as ConditionGrade | '' }))
          }
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
        >
          <option value="">All Conditions</option>
          <option value="Like New">Like New</option>
          <option value="Excellent">Excellent</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-warranty" className="block text-xs font-semibold text-[#171717]">
          Warranty
        </label>
        <select
          id="filter-warranty"
          value={filters.warranty}
          onChange={(e) => setFilters((f) => ({ ...f, warranty: e.target.value }))}
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
        >
          <option value="">Any Warranty</option>
          {facetOptions.warranties.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-availability" className="block text-xs font-semibold text-[#171717]">
          Availability
        </label>
        <select
          id="filter-availability"
          value={filters.availability}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              availability: e.target.value as LaptopFilterState['availability'],
            }))
          }
          className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
        >
          <option value="">All Stock States</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full rounded-lg border border-[#E5E5E5] bg-[#F5F4F0] py-2.5 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#E5E5E5]"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="bg-[#F5F4F0] min-h-[75vh]">
      <div className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#777777]">
            <Link to="/" className="hover:text-[#171717]">Home</Link>
            <span>/</span>
            <Link to="/laptops" className="hover:text-[#171717]">Laptops</Link>
            {(activeBrand || activeCategory) && (
              <>
                <span>/</span>
                <span className="text-[#171717] font-medium">{pageHeading}</span>
              </>
            )}
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#171717] sm:text-4xl">
            {pageHeading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777]">
            Quality-tested enterprise and consumer laptops verified by our technicians. Message directly on WhatsApp to confirm live stock and arrange in-store inspection.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 rounded-xl border border-[#E5E5E5] bg-white p-6">
              <h2 className="font-display text-sm font-bold text-[#171717] mb-4">
                Filter Inventory
              </h2>
              {FilterControls}
            </div>
          </aside>

          {/* Main Catalogue Grid */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E5E5] bg-white px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E5E5E5] px-3.5 py-2 text-xs font-semibold text-[#171717] lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Filters</span>
                </button>
                <span className="text-sm text-[#777777]">
                  {loading ? (
                    'Loading inventory...'
                  ) : (
                    <>
                      Showing <strong className="font-mono-num text-[#171717]">{filteredLaptops.length}</strong> laptops
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-laptops" className="text-xs text-[#777777]">
                  Sort by:
                </label>
                <select
                  id="sort-laptops"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as LaptopSortOption)}
                  className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-[#171717]"
                >
                  <option value="featured">Featured Products</option>
                  <option value="best-selling">Best-Selling Products</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 animate-pulse rounded-xl border border-[#E5E5E5] bg-white" />
                ))}
              </div>
            ) : filteredLaptops.length === 0 ? (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-12 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-[#171717]">
                  No laptops match your selected filters
                </p>
                <p className="text-sm text-[#777777]">
                  Adjust your specification filters or reset to inspect all available refurbished systems.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-2 inline-flex rounded-lg bg-[#17191C] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-6">
                {filteredLaptops.map((laptop) => (
                  <ProductCard key={laptop.id} laptop={laptop} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Laptop Filters">
          <div className="fixed inset-0 bg-[#17191C]/50 backdrop-blur-sm" onClick={() => setMobileFiltersOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4">
              <span className="font-display text-sm font-bold text-[#171717]">Filter Laptops</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{FilterControls}</div>
            <div className="border-t border-[#E5E5E5] p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-lg bg-[#17191C] py-3 text-sm font-semibold text-white"
              >
                Show {filteredLaptops.length} Laptops
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
