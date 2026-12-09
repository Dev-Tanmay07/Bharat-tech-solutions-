import React, { useMemo, useState } from 'react';
import { Archive, Edit3, Eye, EyeOff, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { Brand, Category, ConditionGrade, LaptopProduct, StockStatus } from '../../types/domain';
import { formatINR } from '../../utils/catalog';
import { useStore } from '../../context/StoreContext';

interface AdminLaptopsTabProps {
  laptops: LaptopProduct[];
  brands: Brand[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  id: '',
  name: '',
  brand_id: 'brand-dell',
  category_id: 'cat-business',
  model: '',
  sku: '',
  processor: '',
  ram: '',
  storage: '',
  graphics: 'Intel Iris Xe Graphics',
  display_size: '14.0"',
  screen_resolution: '1920 × 1080 Full HD IPS',
  battery_info: 'Verified 85%+ Battery Health',
  operating_system: 'Windows 11 Pro (Licensed)',
  condition: 'Excellent' as ConditionGrade,
  warranty: '6 Months Store Warranty',
  included_accessories: 'Original Power Adapter',
  short_description: '',
  full_description: '',
  original_price: 75000,
  selling_price: 28000,
  stock_quantity: 3,
  stock_status: 'In Stock' as StockStatus,
  is_featured: false,
  is_best_selling: false,
  is_latest: true,
  is_published: true,
  is_archived: false,
  image_urls: ['/src/assets/images/laptop_business_pro_1794677096297.jpg'],
};

export function AdminLaptopsTab({ laptops, brands, categories, onRefresh }: AdminLaptopsTabProps) {
  const { addToast } = useStore();
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<LaptopProduct | null>(null);

  const laptopCategories = categories.filter((c) => c.type === 'laptop');

  const visibleLaptops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return laptops.filter((l) => {
      if (!showArchived && l.is_archived) return false;
      if (showArchived && !l.is_archived) return false;
      if (q) {
        return `${l.name} ${l.sku} ${l.brand_name} ${l.processor}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [laptops, search, showArchived]);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      sku: `BTS-LAP-${Math.floor(100 + Math.random() * 899)}`,
    });
    setModalOpen(true);
  };

  const openEdit = (l: LaptopProduct) => {
    setForm({
      id: l.id,
      name: l.name,
      brand_id: l.brand_id,
      category_id: l.category_id,
      model: l.model,
      sku: l.sku,
      processor: l.processor,
      ram: l.ram,
      storage: l.storage,
      graphics: l.graphics,
      display_size: l.display_size,
      screen_resolution: l.screen_resolution,
      battery_info: l.battery_info,
      operating_system: l.operating_system,
      condition: l.condition,
      warranty: l.warranty,
      included_accessories: l.included_accessories,
      short_description: l.short_description,
      full_description: l.full_description,
      original_price: l.original_price,
      selling_price: l.selling_price,
      stock_quantity: l.stock_quantity,
      stock_status: l.stock_status,
      is_featured: l.is_featured,
      is_best_selling: l.is_best_selling,
      is_latest: l.is_latest,
      is_published: l.is_published,
      is_archived: l.is_archived,
      image_urls: l.images.map((img) => img.url),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result !== 'string') return;
        try {
          const res = await fetch('/api/admin/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataUrl: reader.result, folder: 'laptops' }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error);
          setForm((prev) => ({ ...prev, image_urls: [...prev.image_urls, data.url] }));
          addToast('Laptop image uploaded.', 'success');
        } catch (err: unknown) {
          addToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) {
      addToast('Product name and SKU are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      const url = isEdit ? `/api/admin/laptops/${form.id}` : '/api/admin/laptops';
      const method = isEdit ? 'PUT' : 'POST';
      const payload = { ...form };
      if (!isEdit) delete (payload as { id?: string }).id;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Could not save laptop.');
      }
      addToast(isEdit ? 'Laptop updated and synced live.' : 'New laptop added to catalog.', 'success');
      setModalOpen(false);
      await onRefresh();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (l: LaptopProduct) => {
    const res = await fetch(`/api/admin/laptops/${l.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_published: !l.is_published }),
    });
    if (res.ok) {
      addToast(l.is_published ? 'Laptop unpublished.' : 'Laptop published live.', 'success');
      await onRefresh();
    }
  };

  const toggleArchive = async (l: LaptopProduct) => {
    const res = await fetch(`/api/admin/laptops/${l.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_archived: !l.is_archived }),
    });
    if (res.ok) {
      addToast(l.is_archived ? 'Laptop restored from archive.' : 'Laptop moved to archive.', 'success');
      await onRefresh();
    }
  };

  const handleDelete = async (l: LaptopProduct) => {
    const res = await fetch(`/api/admin/laptops/${l.id}`, { method: 'DELETE' });
    if (res.ok) {
      addToast(`Deleted ${l.name}.`, 'success');
      setConfirmDelete(null);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search laptops or SKU..."
            className="w-64 rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
              showArchived ? 'border-[#17191C] bg-[#17191C] text-white' : 'border-[#E5E5E5] bg-white text-[#171717]'
            }`}
          >
            {showArchived ? 'Viewing Archived' : 'View Active Inventory'}
          </button>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#17191C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#22252A]"
        >
          <Plus className="h-4 w-4 text-[#C4A47C]" />
          <span>Add New Laptop</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E5E5E5] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E5E5E5] bg-[#F5F4F0] text-xs font-semibold text-[#777777]">
            <tr>
              <th className="px-4 py-3">Laptop</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Specs</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5]">
            {visibleLaptops.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#777777]">
                  No laptops found in this view.
                </td>
              </tr>
            ) : (
              visibleLaptops.map((l) => (
                <tr key={l.id} className="hover:bg-[#F5F4F0]/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={l.images[0]?.url || '/src/assets/images/laptop_business_pro_1794677096297.jpg'}
                        alt={l.name}
                        className="h-10 w-14 rounded object-cover border border-[#E5E5E5]"
                      />
                      <div>
                        <p className="font-semibold text-[#171717]">{l.name}</p>
                        <p className="text-xs text-[#777777]">
                          {l.brand_name} · {l.condition}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono-num text-xs text-[#171717]">{l.sku}</td>
                  <td className="px-4 py-3 text-xs text-[#777777]">
                    {l.processor} · {l.ram} · {l.storage}
                  </td>
                  <td className="px-4 py-3 font-mono-num font-semibold text-[#171717]">
                    {formatINR(l.selling_price)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-mono-num font-semibold">{l.stock_quantity}</span> ({l.stock_status})
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {l.is_published ? 'Published' : 'Draft'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(l)}
                        aria-label={`Edit ${l.name}`}
                        className="rounded-lg border border-[#E5E5E5] p-2 text-[#171717] hover:bg-[#F5F4F0]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePublish(l)}
                        aria-label={l.is_published ? `Unpublish ${l.name}` : `Publish ${l.name}`}
                        className="rounded-lg border border-[#E5E5E5] p-2 text-[#171717] hover:bg-[#F5F4F0]"
                      >
                        {l.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleArchive(l)}
                        aria-label={l.is_archived ? `Restore ${l.name}` : `Archive ${l.name}`}
                        className="rounded-lg border border-[#E5E5E5] p-2 text-[#171717] hover:bg-[#F5F4F0]"
                      >
                        {l.is_archived ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(l)}
                        aria-label={`Delete ${l.name}`}
                        className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Laptop Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191C]/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
              <h2 className="font-display text-xl font-bold text-[#171717]">
                {form.id ? 'Edit Refurbished Laptop' : 'Add Refurbished Laptop'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close modal" className="p-2">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">SKU *</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Brand</label>
                  <select
                    value={form.brand_id}
                    onChange={(e) => setForm((f) => ({ ...f, brand_id: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Category</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
                  >
                    {laptopCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Model</label>
                  <input
                    type="text"
                    value={form.model}
                    onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Processor</label>
                  <input
                    type="text"
                    value={form.processor}
                    onChange={(e) => setForm((f) => ({ ...f, processor: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">RAM</label>
                  <input
                    type="text"
                    value={form.ram}
                    onChange={(e) => setForm((f) => ({ ...f, ram: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Storage</label>
                  <input
                    type="text"
                    value={form.storage}
                    onChange={(e) => setForm((f) => ({ ...f, storage: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Graphics</label>
                  <input
                    type="text"
                    value={form.graphics}
                    onChange={(e) => setForm((f) => ({ ...f, graphics: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Display Size</label>
                  <input
                    type="text"
                    value={form.display_size}
                    onChange={(e) => setForm((f) => ({ ...f, display_size: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Screen Resolution</label>
                  <input
                    type="text"
                    value={form.screen_resolution}
                    onChange={(e) => setForm((f) => ({ ...f, screen_resolution: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Battery Info</label>
                  <input
                    type="text"
                    value={form.battery_info}
                    onChange={(e) => setForm((f) => ({ ...f, battery_info: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Operating System</label>
                  <input
                    type="text"
                    value={form.operating_system}
                    onChange={(e) => setForm((f) => ({ ...f, operating_system: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Condition</label>
                  <select
                    value={form.condition}
                    onChange={(e) => setForm((f) => ({ ...f, condition: e.target.value as ConditionGrade }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
                  >
                    <option value="Like New">Like New</option>
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Warranty</label>
                  <input
                    type="text"
                    value={form.warranty}
                    onChange={(e) => setForm((f) => ({ ...f, warranty: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Included Accessories</label>
                  <input
                    type="text"
                    value={form.included_accessories}
                    onChange={(e) => setForm((f) => ({ ...f, included_accessories: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Original Price (INR)</label>
                  <input
                    type="number"
                    value={form.original_price}
                    onChange={(e) => setForm((f) => ({ ...f, original_price: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Selling Price (INR)</label>
                  <input
                    type="number"
                    value={form.selling_price}
                    onChange={(e) => setForm((f) => ({ ...f, selling_price: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Stock Quantity</label>
                  <input
                    type="number"
                    value={form.stock_quantity}
                    onChange={(e) => {
                      const qty = Number(e.target.value);
                      setForm((f) => ({
                        ...f,
                        stock_quantity: qty,
                        stock_status: qty <= 0 ? 'Out of Stock' : qty <= 2 ? 'Low Stock' : 'In Stock',
                      }));
                    }}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Stock Status</label>
                  <select
                    value={form.stock_status}
                    onChange={(e) => setForm((f) => ({ ...f, stock_status: e.target.value as StockStatus }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Short Description</label>
                <input
                  type="text"
                  value={form.short_description}
                  onChange={(e) => setForm((f) => ({ ...f, short_description: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Full Description</label>
                <textarea
                  rows={3}
                  value={form.full_description}
                  onChange={(e) => setForm((f) => ({ ...f, full_description: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-5 text-xs font-medium">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                  />
                  Featured on Homepage
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_best_selling}
                    onChange={(e) => setForm((f) => ({ ...f, is_best_selling: e.target.checked }))}
                  />
                  Best-Selling
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_latest}
                    onChange={(e) => setForm((f) => ({ ...f, is_latest: e.target.checked }))}
                  />
                  Latest Arrival
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
                  />
                  Published Publicly
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2">Product Images (Multi-image Upload)</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E5E5] bg-[#F5F4F0] px-3.5 py-2 text-xs font-semibold">
                    <Upload className="h-4 w-4" />
                    <span>Upload Images</span>
                    <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="sr-only" />
                  </label>
                  {form.image_urls.map((url, idx) => (
                    <div key={idx} className="relative h-16 w-20 overflow-hidden rounded-lg border border-[#E5E5E5]">
                      <img src={url} alt={`Product ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((f) => ({ ...f, image_urls: f.image_urls.filter((_, i) => i !== idx) }))
                        }
                        aria-label="Remove image"
                        className="absolute top-0.5 right-0.5 rounded-full bg-[#17191C]/80 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E5E5E5] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E5E5E5] px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#17191C] px-6 py-2 text-xs font-semibold text-white"
                >
                  {saving ? 'Saving...' : 'Save Laptop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191C]/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#171717]">Delete Laptop?</h3>
            <p className="text-sm text-[#777777]">
              Permanently remove <strong>{confirmDelete.name}</strong> ({confirmDelete.sku})? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-[#E5E5E5] px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmDelete)}
                className="rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
