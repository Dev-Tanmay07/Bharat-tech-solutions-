import React, { useMemo, useState } from 'react';
import { Archive, Edit3, Eye, EyeOff, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { AccessoryProduct, Category, StockStatus } from '../../types/domain';
import { formatINR } from '../../utils/catalog';
import { useStore } from '../../context/StoreContext';

interface AdminAccessoriesTabProps {
  accessories: AccessoryProduct[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export function AdminAccessoriesTab({ accessories, categories, onRefresh }: AdminAccessoriesTabProps) {
  const { addToast } = useStore();
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<AccessoryProduct | null>(null);

  const accCategories = categories.filter((c) => c.type === 'accessory');

  const [form, setForm] = useState({
    id: '',
    name: '',
    brand: '',
    category_id: accCategories[0]?.id || 'acc-chargers',
    sku: '',
    original_price: 2500,
    selling_price: 1699,
    stock_quantity: 5,
    stock_status: 'In Stock' as StockStatus,
    description: '',
    specsText: 'Warranty: 6 Months\nCompatibility: Universal USB-C',
    is_published: true,
    is_archived: false,
    image_urls: ['/src/assets/images/accessories_studio_set_1794677097601.jpg'],
  });

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accessories.filter((a) => {
      if (!showArchived && a.is_archived) return false;
      if (showArchived && !a.is_archived) return false;
      if (q) return `${a.name} ${a.brand} ${a.sku} ${a.category_name}`.toLowerCase().includes(q);
      return true;
    });
  }, [accessories, search, showArchived]);

  const openCreate = () => {
    setForm({
      id: '',
      name: '',
      brand: '',
      category_id: accCategories[0]?.id || 'acc-chargers',
      sku: `BTS-ACC-${Math.floor(100 + Math.random() * 899)}`,
      original_price: 2500,
      selling_price: 1699,
      stock_quantity: 5,
      stock_status: 'In Stock',
      description: '',
      specsText: 'Compatibility: Universal',
      is_published: true,
      is_archived: false,
      image_urls: ['/src/assets/images/accessories_studio_set_1794677097601.jpg'],
    });
    setModalOpen(true);
  };

  const openEdit = (a: AccessoryProduct) => {
    const specsText = Object.entries(a.specifications || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');
    setForm({
      id: a.id,
      name: a.name,
      brand: a.brand,
      category_id: a.category_id,
      sku: a.sku,
      original_price: a.original_price,
      selling_price: a.selling_price,
      stock_quantity: a.stock_quantity,
      stock_status: a.stock_status,
      description: a.description,
      specsText,
      is_published: a.is_published,
      is_archived: a.is_archived,
      image_urls: a.images.map((i) => i.url),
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
            body: JSON.stringify({ dataUrl: reader.result, folder: 'accessories' }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error);
          setForm((prev) => ({ ...prev, image_urls: [...prev.image_urls, data.url] }));
          addToast('Accessory image uploaded.', 'success');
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
      addToast('Accessory name and SKU are required.', 'error');
      return;
    }
    const specsObj: Record<string, string> = {};
    for (const line of form.specsText.split('\n')) {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k && v) specsObj[k] = v;
      }
    }

    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      const url = isEdit ? `/api/admin/accessories/${form.id}` : '/api/admin/accessories';
      const method = isEdit ? 'PUT' : 'POST';
      const payload = {
        ...form,
        specifications: specsObj,
      };
      if (!isEdit) delete (payload as { id?: string }).id;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Could not save accessory.');
      addToast(isEdit ? 'Accessory updated.' : 'Accessory added.', 'success');
      setModalOpen(false);
      await onRefresh();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName.trim(), type: 'accessory' }),
    });
    if (res.ok) {
      setNewCatName('');
      addToast('Accessory category added.', 'success');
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
            placeholder="Search accessories or SKU..."
            className="w-64 rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
              showArchived ? 'border-[#17191C] bg-[#17191C] text-white' : 'border-[#E5E5E5] bg-white text-[#171717]'
            }`}
          >
            {showArchived ? 'Viewing Archived' : 'View Active Accessories'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleAddCategory} className="flex items-center gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category name..."
              className="w-44 rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold hover:bg-[#F5F4F0]"
            >
              Add Category
            </button>
          </form>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#17191C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#22252A]"
          >
            <Plus className="h-4 w-4 text-[#C4A47C]" />
            <span>Add Accessory</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E5E5E5] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E5E5E5] bg-[#F5F4F0] text-xs font-semibold text-[#777777]">
            <tr>
              <th className="px-4 py-3">Accessory</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5]">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#777777]">
                  No accessories in this view.
                </td>
              </tr>
            ) : (
              visible.map((a) => (
                <tr key={a.id} className="hover:bg-[#F5F4F0]/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#171717]">{a.name}</p>
                    <p className="text-xs text-[#777777]">{a.brand}</p>
                  </td>
                  <td className="px-4 py-3 font-mono-num text-xs">{a.sku}</td>
                  <td className="px-4 py-3 text-xs text-[#777777]">{a.category_name}</td>
                  <td className="px-4 py-3 font-mono-num font-semibold">{formatINR(a.selling_price)}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-mono-num font-semibold">{a.stock_quantity}</span> ({a.stock_status})
                  </td>
                  <td className="px-4 py-3 text-xs">{a.is_published ? 'Published' : 'Hidden'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(a)}
                        aria-label={`Edit ${a.name}`}
                        className="rounded-lg border border-[#E5E5E5] p-2 hover:bg-[#F5F4F0]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/accessories/${a.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ is_published: !a.is_published }),
                          });
                          await onRefresh();
                        }}
                        aria-label={`Toggle visibility for ${a.name}`}
                        className="rounded-lg border border-[#E5E5E5] p-2 hover:bg-[#F5F4F0]"
                      >
                        {a.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/accessories/${a.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ is_archived: !a.is_archived }),
                          });
                          await onRefresh();
                        }}
                        aria-label={a.is_archived ? `Restore ${a.name}` : `Archive ${a.name}`}
                        className="rounded-lg border border-[#E5E5E5] p-2 hover:bg-[#F5F4F0]"
                      >
                        {a.is_archived ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(a)}
                        aria-label={`Delete ${a.name}`}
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191C]/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
              <h2 className="font-display text-xl font-bold text-[#171717]">
                {form.id ? 'Edit Accessory' : 'Add Accessory'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-2" aria-label="Close modal">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">Accessory Name *</label>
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
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Category</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
                  >
                    {accCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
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
                      const q = Number(e.target.value);
                      setForm((f) => ({
                        ...f,
                        stock_quantity: q,
                        stock_status: q <= 0 ? 'Out of Stock' : q <= 2 ? 'Low Stock' : 'In Stock',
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
                <label className="block text-xs font-semibold">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Specifications (Key: Value per line)</label>
                <textarea
                  rows={3}
                  value={form.specsText}
                  onChange={(e) => setForm((f) => ({ ...f, specsText: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-xs font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2">Accessory Images</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E5E5] bg-[#F5F4F0] px-3.5 py-2 text-xs font-semibold">
                    <Upload className="h-4 w-4" />
                    <span>Upload Images</span>
                    <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="sr-only" />
                  </label>
                  {form.image_urls.map((url, idx) => (
                    <div key={idx} className="relative h-14 w-16 overflow-hidden rounded-lg border border-[#E5E5E5]">
                      <img src={url} alt={`Accessory ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, image_urls: f.image_urls.filter((_, i) => i !== idx) }))}
                        className="absolute top-0.5 right-0.5 rounded-full bg-[#17191C]/80 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E5E5E5] pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[#E5E5E5] px-4 py-2 text-xs font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-lg bg-[#17191C] px-6 py-2 text-xs font-semibold text-white">
                  {saving ? 'Saving...' : 'Save Accessory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191C]/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">Delete Accessory?</h3>
            <p className="text-sm text-[#777777]">
              Permanently delete <strong>{confirmDelete.name}</strong>?
            </p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setConfirmDelete(null)} className="rounded-lg border border-[#E5E5E5] px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch(`/api/admin/accessories/${confirmDelete.id}`, { method: 'DELETE' });
                  if (res.ok) {
                    addToast('Accessory deleted.', 'success');
                    setConfirmDelete(null);
                    await onRefresh();
                  }
                }}
                className="rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
