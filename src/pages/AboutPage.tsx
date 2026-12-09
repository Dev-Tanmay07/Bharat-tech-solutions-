import { useEffect } from 'react';
import { CheckCircle2, MapPin, MessageCircle, Phone, ShieldCheck, Wrench } from 'lucide-react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function AboutPage() {
  const { settings } = useStore();

  useEffect(() => {
    applyPageSeo({
      title: 'About Us — Bharat Tech Solutions, New Delhi',
      description:
        'Learn about Bharat Tech Solutions in East Vinod Nagar, New Delhi: our 24-point refurbished laptop inspection process, transparent repair standards, and customer commitment.',
    });
  }, []);

  const inspectionStages = [
    {
      title: '01. Physical & Chassis Audit',
      detail: 'Hinge tension testing, port integrity checks (USB-C, HDMI, audio, charging), palmrest, bezel, and structural frame inspection.',
    },
    {
      title: '02. Thermal & Processor Stress',
      detail: 'Sustained CPU/GPU workload testing, cooling fan acoustic inspection, heatsink dust cleaning, and fresh thermal paste application where required.',
    },
    {
      title: '03. Storage, Memory & Battery Health',
      detail: 'SMART diagnostics on NVMe SSDs, memory stability validation, and measured battery health reporting before any unit is listed.',
    },
    {
      title: '04. Display, Input & Clean OS Setup',
      detail: 'Dead-pixel and backlight uniformity checks, full keyboard & trackpad verification, webcam/mic testing, and clean OS installation.',
    },
  ];

  return (
    <div className="bg-[#F5F4F0] pb-20">
      <div className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-[#777777]">
            <Link to="/" className="hover:text-[#171717]">Home</Link>
            <span>/</span>
            <span className="text-[#171717] font-medium">About Us</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#171717] text-balance sm:text-4xl lg:text-5xl">
            Honest Refurbished Hardware &amp; Precision Laptop Care.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#777777]">
            Bharat Tech Solutions is a New Delhi technology retail and service store focused on quality-tested refurbished laptops, practical accessories, and transparent laptop repairs.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 pt-12 sm:px-6 lg:px-8 space-y-12">
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
            <ShieldCheck className="h-6 w-6 text-[#8A6D46]" />
            <h2 className="font-display text-2xl font-bold text-[#171717]">Our Mission</h2>
            <p className="text-sm leading-relaxed text-[#777777]">
              Buying a pre-owned laptop should feel clear, predictable, and safe. Our mission is to make enterprise-class computing accessible to students, independent professionals, and growing teams in New Delhi without guesswork—backed by verified specifications, accurate cosmetic grading, and real technical support.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
            <Wrench className="h-6 w-6 text-[#8A6D46]" />
            <h2 className="font-display text-2xl font-bold text-[#171717]">Customer Commitment</h2>
            <p className="text-sm leading-relaxed text-[#777777]">
              We do not push automated online checkouts for refurbished machines. Every customer speaks directly with our store team via WhatsApp, phone, or in-person at our East Vinod Nagar location—so you can inspect actual unit condition, clarify battery and warranty terms, and choose confidently.
            </p>
          </section>
        </div>

        <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#8A6D46]">INSPECTION STANDARDS</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#171717] sm:text-3xl">
              Our Refurbished Laptop Quality Process
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {inspectionStages.map((stage) => (
              <div key={stage.title} className="rounded-xl border border-[#E5E5E5] bg-[#F5F4F0]/55 p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#8A6D46] shrink-0" />
                  <h3 className="font-display text-base font-semibold text-[#171717]">{stage.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-[#777777]">{stage.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-[#17191C] text-white p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Visit Bharat Tech Solutions
              </h2>
              <p className="flex items-start gap-2.5 text-sm text-[#B8B8B8]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A47C]" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2.5 text-sm text-[#B8B8B8]">
                <Phone className="h-4 w-4 shrink-0 text-[#C4A47C]" />
                <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="font-mono-num hover:text-white">
                  {settings.phone}
                </a>
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
              <a
                href={buildGeneralWhatsAppUrl(settings.whatsapp_number)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C4A47C] px-5 py-2.5 text-sm font-semibold text-[#171717]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Store</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Contact Details
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
