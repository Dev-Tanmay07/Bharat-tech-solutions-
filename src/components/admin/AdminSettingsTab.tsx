import React, { useState } from 'react';
import { Plus, Shield, Trash2 } from 'lucide-react';
import type { BannerItem, ReviewItem, SiteSettings } from '../../types/domain';
import { useStore } from '../../context/StoreContext';

interface AdminSettingsTabProps {
  settings: SiteSettings;
  banners: BannerItem[];
  reviews: ReviewItem[];
  mfaEnabled: boolean;
  onRefresh: () => Promise<void>;
}

export function AdminSettingsTab({
  settings,
  banners,
  reviews,
  mfaEnabled,
  onRefresh,
}: AdminSettingsTabProps) {
  const { addToast, refreshCatalog } = useStore();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [mfaState, setMfaState] = useState(mfaEnabled);
  const [newReview, setNewReview] = useState({
    customer_name: '',
    role_or_org: '',
    before_context: '',
    outcome_quote: '',
  });

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save settings.');
      addToast('Website settings & policies synced live.', 'success');
      await onRefresh();
      await refreshCatalog();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleMfa = async () => {
    const next = !mfaState;
    const res = await fetch('/api/admin/security/mfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: next }),
    });
    if (res.ok) {
      setMfaState(next);
      addToast(next ? 'Two-step MFA enabled for admin login.' : 'Two-step MFA disabled.', 'success');
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.customer_name.trim() || !newReview.outcome_quote.trim()) return;
    const res = await fetch('/api/admin/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReview),
    });
    if (res.ok) {
      setNewReview({ customer_name: '', role_or_org: '', before_context: '', outcome_quote: '' });
      addToast('Customer review published.', 'success');
      await onRefresh();
      await refreshCatalog();
    }
  };

  return (
    <div className="space-y-10">
      <form onSubmit={handleSaveSettings} className="space-y-8">
        {/* Business Info & Live Hero Copy */}
        <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#171717]">
            Business Information &amp; Homepage Content
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Business Name</label>
              <input
                type="text"
                value={form.business_name}
                onChange={(e) => setForm((s) => ({ ...s, business_name: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Phone Number</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">WhatsApp Number</label>
              <input
                type="text"
                value={form.whatsapp_number}
                onChange={(e) => setForm((s) => ({ ...s, whatsapp_number: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Hero Headline</label>
              <input
                type="text"
                value={form.hero_headline}
                onChange={(e) => setForm((s) => ({ ...s, hero_headline: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold">Hero Subheadline</label>
            <textarea
              rows={2}
              value={form.hero_subheadline}
              onChange={(e) => setForm((s) => ({ ...s, hero_subheadline: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold">Store Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm((s) => ({ ...s, address: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Warranty Summary</label>
              <textarea
                rows={2}
                value={form.warranty_summary}
                onChange={(e) => setForm((s) => ({ ...s, warranty_summary: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Footer Tagline</label>
              <textarea
                rows={2}
                value={form.footer_tagline}
                onChange={(e) => setForm((s) => ({ ...s, footer_tagline: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.rental_coming_soon_enabled}
                onChange={(e) =>
                  setForm((s) => ({ ...s, rental_coming_soon_enabled: e.target.checked }))
                }
              />
              Show Rent a Laptop — Coming Soon Section
            </label>
          </div>
        </section>

        {/* Business Operating Hours */}
        <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#171717]">Operating Hours (IST)</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(Object.keys(form.business_hours) as Array<keyof typeof form.business_hours>).map((day) => {
              const d = form.business_hours[day];
              return (
                <div key={day} className="rounded-lg border border-[#E5E5E5] p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span>{day}</span>
                    <label className="flex items-center gap-1 font-normal">
                      <input
                        type="checkbox"
                        checked={d.closed}
                        onChange={(e) =>
                          setForm((s) => ({
                            ...s,
                            business_hours: {
                              ...s.business_hours,
                              [day]: { ...d, closed: e.target.checked, label: e.target.checked ? 'CLOSED' : '11:00 AM – 7:00 PM' },
                            },
                          }))
                        }
                      />
                      Closed
                    </label>
                  </div>
                  {!d.closed && (
                    <input
                      type="text"
                      value={d.label}
                      onChange={(e) =>
                        setForm((s) => ({
                          ...s,
                          business_hours: {
                            ...s.business_hours,
                            [day]: { ...d, label: e.target.value },
                          },
                        }))
                      }
                      className="w-full rounded border border-[#E5E5E5] px-2 py-1 text-xs"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Editable Legal Policies */}
        <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#171717]">Legal &amp; Store Policies</h2>
          {(
            [
              ['privacy_policy', 'Privacy Policy'],
              ['terms_and_conditions', 'Terms and Conditions'],
              ['warranty_policy', 'Warranty Policy'],
              ['return_and_refund_policy', 'Return and Refund Policy'],
              ['shipping_policy', 'Shipping Policy'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold">{label}</label>
              <textarea
                rows={3}
                value={form.policies[key]}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    policies: { ...s.policies, [key]: e.target.value },
                  }))
                }
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-xs leading-relaxed"
              />
            </div>
          ))}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#17191C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#22252A]"
            >
              {saving ? 'Saving & Syncing...' : 'Save Settings & Publish Live'}
            </button>
          </div>
        </section>
      </form>

      {/* Banners Quick Editor */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#171717]">Promotional Banners</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div key={b.id} className="rounded-lg border border-[#E5E5E5] p-4 space-y-2 text-xs">
              <p className="font-semibold text-[#171717]">{b.title}</p>
              <p className="text-[#777777]">{b.subtitle}</p>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/banners/${b.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ is_active: !b.is_active }),
                  });
                  await onRefresh();
                  await refreshCatalog();
                }}
                className="rounded border border-[#E5E5E5] px-3 py-1 font-semibold"
              >
                {b.is_active ? 'Active (Click to Hide)' : 'Hidden (Click to Activate)'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Reviews Management */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#171717]">Customer Testimonials</h2>
        <form onSubmit={handleAddReview} className="grid gap-3 sm:grid-cols-2 rounded-lg bg-[#F5F4F0] p-4">
          <input
            type="text"
            placeholder="Customer Name"
            value={newReview.customer_name}
            onChange={(e) => setNewReview((r) => ({ ...r, customer_name: e.target.value }))}
            className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Role / Locality (e.g. Student · Mayur Vihar)"
            value={newReview.role_or_org}
            onChange={(e) => setNewReview((r) => ({ ...r, role_or_org: e.target.value }))}
            className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Before context / need"
            value={newReview.before_context}
            onChange={(e) => setNewReview((r) => ({ ...r, before_context: e.target.value }))}
            className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs sm:col-span-2"
          />
          <textarea
            rows={2}
            placeholder="Customer outcome quote"
            value={newReview.outcome_quote}
            onChange={(e) => setNewReview((r) => ({ ...r, outcome_quote: e.target.value }))}
            className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs sm:col-span-2"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#17191C] px-4 py-2 text-xs font-semibold text-white sm:w-fit"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Testimonial</span>
          </button>
        </form>

        <div className="divide-y divide-[#E5E5E5]">
          {reviews.map((rev) => (
            <div key={rev.id} className="flex items-start justify-between gap-4 py-3 text-xs">
              <div>
                <p className="font-semibold text-[#171717]">
                  {rev.customer_name} · <span className="font-normal text-[#777777]">{rev.role_or_org}</span>
                </p>
                <p className="mt-1 text-[#777777]">“{rev.outcome_quote}”</p>
              </div>
              <button
                type="button"
                aria-label={`Delete review from ${rev.customer_name}`}
                onClick={async () => {
                  await fetch(`/api/admin/reviews/${rev.id}`, { method: 'DELETE' });
                  await onRefresh();
                  await refreshCatalog();
                }}
                className="rounded border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Security Settings (Optional MFA) */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-[#8A6D46]" />
          <div>
            <h3 className="font-display text-sm font-bold text-[#171717]">
              Two-Step Multi-Factor Authentication (MFA)
            </h3>
            <p className="text-xs text-[#777777]">
              Require a 6-digit verification code after password check when signing into `/admin`.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleMfa}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            mfaState ? 'bg-emerald-700 text-white' : 'border border-[#E5E5E5] bg-[#F5F4F0] text-[#171717]'
          }`}
        >
          {mfaState ? 'MFA Enabled' : 'Enable MFA'}
        </button>
      </section>
    </div>
  );
}
