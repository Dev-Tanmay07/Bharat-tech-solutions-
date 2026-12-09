import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Upload, Wrench, X } from 'lucide-react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { REPAIR_SERVICES } from '../utils/constants';
import { validateRepairForm } from '../utils/catalog';
import { buildRepairWhatsAppUrl } from '../utils/whatsapp';
import { storeImages } from '../utils/assets';
import type { RepairRequest } from '../types/domain';

export function RepairPage() {
  const { settings, addToast } = useStore();
  const [form, setForm] = useState({
    customer_name: '',
    mobile_number: '',
    laptop_brand: '',
    laptop_model: '',
    repair_type: REPAIR_SERVICES[0] as string,
    problem_description: '',
    preferred_contact_method: 'WhatsApp' as 'WhatsApp' | 'Phone Call',
  });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<RepairRequest | null>(null);

  useEffect(() => {
    applyPageSeo({
      title: 'Laptop Repair & Upgrade Services — Bharat Tech Solutions, New Delhi',
      description:
        'Screen replacement, battery replacement, motherboard diagnostics, charging port repair, RAM & SSD upgrades in East Vinod Nagar, New Delhi.',
    });
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3 - uploadedImages.length);
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        addToast('Only PNG, JPG, or WebP images are supported.', 'error');
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setUploadedImages((prev) => [...prev.slice(0, 2), reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateRepairForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      addToast('Please review the highlighted fields before submitting.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/repairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, images: uploadedImages }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || 'Could not submit repair enquiry.');
      }
      setSubmittedEnquiry(data.enquiry);
      addToast(`Repair enquiry ${data.enquiry.enquiry_code} saved successfully.`, 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = submittedEnquiry
    ? buildRepairWhatsAppUrl(submittedEnquiry, settings.whatsapp_number)
    : '';

  return (
    <div className="bg-[#F5F4F0] pb-20">
      <div className="border-b border-[#E5E5E5] bg-[#17191C] text-white">
        <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-[#B8B8B8]">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">Laptop Repair</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-balance sm:text-4xl lg:text-5xl">
            Reliable Laptop Repair and Upgrade Solutions.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#B8B8B8] sm:text-base">
            Transparent component-level diagnostics, genuine replacement screens, OEM batteries, cooling service, and NVMe SSD or RAM upgrades in East Vinod Nagar, New Delhi.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: All 18 Repair Services */}
          <div className="lg:col-span-5 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
              <img
                src={storeImages.repair}
                alt="Bharat Tech Solutions laptop diagnostic bench"
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="p-6 space-y-2">
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  18 Specialized Repair &amp; Upgrade Services
                </h2>
                <p className="text-xs leading-relaxed text-[#777777]">
                  Select any service below to prefill your repair enquiry form. Physical inspection is conducted before sharing your final cost estimate.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {REPAIR_SERVICES.map((service, idx) => {
                  const selected = form.repair_type === service;
                  return (
                    <button
                      key={service}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, repair_type: service }))}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                        selected
                          ? 'border-[#17191C] bg-[#17191C] text-white'
                          : 'border-[#E5E5E5] bg-[#F5F4F0]/50 text-[#171717] hover:bg-[#F5F4F0]'
                      }`}
                    >
                      <span>
                        {String(idx + 1).padStart(2, '0')}. {service}
                      </span>
                      <Wrench className={`h-3.5 w-3.5 shrink-0 ${selected ? 'text-[#C4A47C]' : 'text-[#777777]'}`} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Repair Enquiry Form / Confirmation */}
          <div className="lg:col-span-7">
            {submittedEnquiry ? (
              <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-10 space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-700">ENQUIRY RECORDED</p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-[#171717]">
                      Enquiry ID: <span className="font-mono-num">{submittedEnquiry.enquiry_code}</span>
                    </h2>
                    <p className="mt-2 text-sm text-[#777777]">
                      Your repair request for <strong className="text-[#171717]">{submittedEnquiry.laptop_brand} {submittedEnquiry.laptop_model}</strong> ({submittedEnquiry.repair_type}) has been saved.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#F5F4F0] p-5 space-y-2 text-sm">
                  <p><strong className="text-[#171717]">Customer:</strong> {submittedEnquiry.customer_name}</p>
                  <p><strong className="text-[#171717]">Mobile:</strong> <span className="font-mono-num">{submittedEnquiry.mobile_number}</span></p>
                  <p><strong className="text-[#171717]">Preferred Contact:</strong> {submittedEnquiry.preferred_contact_method}</p>
                  <p><strong className="text-[#171717]">Issue:</strong> {submittedEnquiry.problem_description}</p>
                </div>

                <div className="space-y-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#17191C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#22252A]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C4A47C]" />
                    <span>Open WhatsApp with Repair Summary</span>
                  </a>
                  <p className="text-xs leading-relaxed text-[#777777]">
                    Note: Opening WhatsApp prefills your Enquiry ID and laptop issue details. Messages are not sent automatically—please review and tap Send inside WhatsApp to connect with our technician.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedEnquiry(null);
                      setForm({
                        customer_name: '',
                        mobile_number: '',
                        laptop_brand: '',
                        laptop_model: '',
                        repair_type: REPAIR_SERVICES[0],
                        problem_description: '',
                        preferred_contact_method: 'WhatsApp',
                      });
                      setUploadedImages([]);
                    }}
                    className="text-xs font-semibold text-[#171717] underline"
                  >
                    Submit another repair enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-10 space-y-6"
              >
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#171717]">
                    Submit a Laptop Repair Enquiry
                  </h2>
                  <p className="mt-1 text-sm text-[#777777]">
                    Share your laptop model and symptoms. We generate an Enquiry ID and prepare a WhatsApp summary for fast technician review.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="repair-name" className="block text-xs font-semibold text-[#171717]">
                      Customer Name *
                    </label>
                    <input
                      id="repair-name"
                      type="text"
                      value={form.customer_name}
                      onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                      placeholder="Full name"
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:border-[#17191C] focus:outline-none"
                    />
                    {errors.customer_name && (
                      <p className="mt-1 text-xs text-red-700">{errors.customer_name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="repair-mobile" className="block text-xs font-semibold text-[#171717]">
                      Mobile Number *
                    </label>
                    <input
                      id="repair-mobile"
                      type="tel"
                      value={form.mobile_number}
                      onChange={(e) => setForm((f) => ({ ...f, mobile_number: e.target.value }))}
                      placeholder="10-digit mobile number"
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm font-mono-num focus:border-[#17191C] focus:outline-none"
                    />
                    {errors.mobile_number && (
                      <p className="mt-1 text-xs text-red-700">{errors.mobile_number}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="repair-brand" className="block text-xs font-semibold text-[#171717]">
                      Laptop Brand *
                    </label>
                    <input
                      id="repair-brand"
                      type="text"
                      value={form.laptop_brand}
                      onChange={(e) => setForm((f) => ({ ...f, laptop_brand: e.target.value }))}
                      placeholder="e.g. Dell, Lenovo, HP, Apple"
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:border-[#17191C] focus:outline-none"
                    />
                    {errors.laptop_brand && (
                      <p className="mt-1 text-xs text-red-700">{errors.laptop_brand}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="repair-model" className="block text-xs font-semibold text-[#171717]">
                      Laptop Model *
                    </label>
                    <input
                      id="repair-model"
                      type="text"
                      value={form.laptop_model}
                      onChange={(e) => setForm((f) => ({ ...f, laptop_model: e.target.value }))}
                      placeholder="e.g. Latitude 5420 / ThinkPad T14"
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:border-[#17191C] focus:outline-none"
                    />
                    {errors.laptop_model && (
                      <p className="mt-1 text-xs text-red-700">{errors.laptop_model}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="repair-type" className="block text-xs font-semibold text-[#171717]">
                      Repair Type *
                    </label>
                    <select
                      id="repair-type"
                      value={form.repair_type}
                      onChange={(e) => setForm((f) => ({ ...f, repair_type: e.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm"
                    >
                      {REPAIR_SERVICES.map((svc) => (
                        <option key={svc} value={svc}>
                          {svc}
                        </option>
                      ))}
                    </select>
                    {errors.repair_type && (
                      <p className="mt-1 text-xs text-red-700">{errors.repair_type}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="repair-contact-method" className="block text-xs font-semibold text-[#171717]">
                      Preferred Contact Method
                    </label>
                    <select
                      id="repair-contact-method"
                      value={form.preferred_contact_method}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          preferred_contact_method: e.target.value as 'WhatsApp' | 'Phone Call',
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm"
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Phone Call">Phone Call</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="repair-desc" className="block text-xs font-semibold text-[#171717]">
                    Problem Description *
                  </label>
                  <textarea
                    id="repair-desc"
                    rows={4}
                    value={form.problem_description}
                    onChange={(e) => setForm((f) => ({ ...f, problem_description: e.target.value }))}
                    placeholder="Describe symptoms, error messages, physical damage, or upgrade capacity needed..."
                    className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:border-[#17191C] focus:outline-none"
                  />
                  {errors.problem_description && (
                    <p className="mt-1 text-xs text-red-700">{errors.problem_description}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171717]">
                    Optional Photos (Up to 3 images showing damage or issue)
                  </label>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E5E5] bg-[#F5F4F0] px-4 py-2.5 text-xs font-semibold text-[#171717] hover:bg-[#E5E5E5]">
                      <Upload className="h-4 w-4" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                    {uploadedImages.map((src, i) => (
                      <div key={i} className="relative h-14 w-14 overflow-hidden rounded-lg border border-[#E5E5E5]">
                        <img src={src} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          aria-label="Remove uploaded image"
                          onClick={() => setUploadedImages((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute top-0.5 right-0.5 rounded-full bg-[#17191C]/80 p-0.5 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#17191C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#22252A] disabled:opacity-60"
                >
                  {submitting ? 'Submitting Enquiry...' : 'Submit Repair Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
