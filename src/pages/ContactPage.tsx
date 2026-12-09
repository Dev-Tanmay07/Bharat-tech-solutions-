import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { validateContactForm } from '../utils/catalog';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function ContactPage() {
  const { settings, liveStatus, addToast } = useStore();
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    subject: 'Laptop Enquiry',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    applyPageSeo({
      title: 'Contact Us — Bharat Tech Solutions | East Vinod Nagar, New Delhi',
      description:
        'Visit Bharat Tech Solutions at Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi 110091 or message us on WhatsApp at +91 99996 29747.',
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateContactForm(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');
      setSent(true);
      addToast('Your message has been sent to our store team.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Unable to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const hoursOrder: Array<keyof typeof settings.business_hours> = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(settings.maps_embed_query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="bg-[#F5F4F0] pb-20">
      <div className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-[#777777]">
            <Link to="/" className="hover:text-[#171717]">Home</Link>
            <span>/</span>
            <span className="text-[#171717] font-medium">Contact Us</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#171717] sm:text-4xl">
            Contact Bharat Tech Solutions
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777]">
            Reach us directly by phone, WhatsApp, or visit our East Vinod Nagar store during operating hours.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Store Info & Live Hours */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#777777]">LIVE STORE STATUS (IST)</p>
                  <p className="mt-0.5 font-mono-num text-sm font-medium text-[#171717]">
                    {liveStatus.istTimeFormatted} · {liveStatus.dayName}
                  </p>
                </div>
                <span
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${
                    liveStatus.isOpen
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-[#F5F4F0] text-[#8A6D46] border border-[#E5E5E5]'
                  }`}
                >
                  {liveStatus.statusLabel}
                </span>
              </div>

              <div className="space-y-3 text-sm text-[#171717]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6D46]" />
                  <div>
                    <p className="font-semibold">Store Address</p>
                    <p className="mt-0.5 text-[#777777]">{settings.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6D46]" />
                  <div>
                    <p className="font-semibold">Phone</p>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="font-mono-num text-[#171717] hover:underline"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6D46]" />
                  <div>
                    <p className="font-semibold">WhatsApp</p>
                    <a
                      href={buildGeneralWhatsAppUrl(settings.whatsapp_number)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-num text-[#171717] hover:underline"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <a
                  href={settings.directions_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-[#17191C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#22252A]"
                >
                  Get Directions
                </a>
                <a
                  href={buildGeneralWhatsAppUrl(settings.whatsapp_number)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-semibold text-[#171717] hover:bg-[#F5F4F0]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#8A6D46]" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#8A6D46]" />
                <h2 className="font-display text-base font-bold text-[#171717]">Opening Hours</h2>
              </div>
              <div className="divide-y divide-[#E5E5E5] text-xs">
                {hoursOrder.map((day) => {
                  const sched = settings.business_hours[day];
                  const isToday = liveStatus.dayName === day;
                  return (
                    <div
                      key={day}
                      className={`flex items-center justify-between py-2.5 ${
                        isToday ? 'font-semibold text-[#171717]' : 'text-[#777777]'
                      }`}
                    >
                      <span>{day} {isToday ? '(Today)' : ''}</span>
                      <span className={`font-mono-num ${sched.closed ? 'text-[#8A6D46]' : ''}`}>
                        {sched.closed ? 'CLOSED' : sched.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 space-y-6">
            {sent ? (
              <div className="rounded-2xl border border-[#E5E5E5] bg-white p-8 space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                  <h2 className="font-display text-2xl font-bold text-[#171717]">Message Received</h2>
                </div>
                <p className="text-sm text-[#777777]">
                  Thank you for contacting Bharat Tech Solutions. Our team will reach out shortly on your provided number or email.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ full_name: '', phone: '', email: '', subject: 'Laptop Enquiry', message: '' });
                  }}
                  className="text-xs font-semibold text-[#171717] underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-5"
              >
                <div>
                  <h2 className="font-display text-xl font-bold text-[#171717]">Send a Message</h2>
                  <p className="mt-1 text-xs text-[#777777]">
                    Ask about bulk corporate orders, specific model availability, or store pickup timings.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#171717]">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.full_name}
                      onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
                    />
                    {errors.full_name && <p className="mt-1 text-xs text-red-700">{errors.full_name}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#171717]">
                      Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm font-mono-num"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-700">{errors.phone}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[#171717]">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#171717]">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[#171717]">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
                  />
                  {errors.message && <p className="mt-1 text-xs text-red-700">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#17191C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#22252A] disabled:opacity-60"
                >
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            )}

            {/* Google Maps Embed */}
            <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
              <iframe
                title="Bharat Tech Solutions Location Map"
                src={embedUrl}
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
