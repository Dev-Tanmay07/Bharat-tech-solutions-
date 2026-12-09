import { useEffect } from 'react';
import { Clock3, Laptop, MessageCircle } from 'lucide-react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { storeImages } from '../utils/assets';

export function RentPage() {
  const { settings } = useStore();

  useEffect(() => {
    applyPageSeo({
      title: 'Laptop Rental — Coming Soon | Bharat Tech Solutions',
      description:
        'Laptop rental services at Bharat Tech Solutions are coming soon. Explore our refurbished laptops while we prepare flexible rental plans.',
    });
  }, []);

  return (
    <div className="bg-[#F5F4F0] pb-20">
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8A6D46]">
                <Link to="/" className="text-[#777777] hover:text-[#171717]">Home</Link>
                <span className="text-[#777777]">/</span>
                <span>Rent a Laptop · Coming Soon</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-[#DCC7A9] bg-[#FBF7F0] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#775A35]">
                <Clock3 className="h-3.5 w-3.5" />
                Coming Soon
              </div>

              <h1 className="font-display text-3xl font-bold text-balance text-[#171717] sm:text-4xl lg:text-5xl">
                Laptop Rental Is Coming Soon
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#777777]">
                We are preparing flexible rental options for students, professionals, and businesses.
                Check back soon for plans, specifications, and availability.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={buildGeneralWhatsAppUrl(
                    settings.whatsapp_number,
                    'Hello Bharat Tech Solutions! Please notify me when your laptop rental service launches.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#17191C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#22252A]"
                >
                  <MessageCircle className="h-4 w-4 text-[#C4A47C]" />
                  <span>Get Launch Updates</span>
                </a>
                <Link
                  to="/laptops"
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-[#E5E5E5] bg-white px-5 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F5F4F0]"
                >
                  Browse Refurbished Laptops
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#F5F4F0]">
                <img
                  src={storeImages.rental}
                  alt="Laptop rental coming soon"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: 'Student Rentals',
              text: 'Semester-length and short-term options planned for study, coding, and internships.',
            },
            {
              title: 'Business Rentals',
              text: 'Future plans for teams, temporary staff, projects, workshops, and enterprise use.',
            },
            {
              title: 'Flexible Terms',
              text: 'Monthly rental choices and pre-tested laptops are currently under preparation.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="mb-3 flex items-center gap-2.5">
                <Laptop className="h-5 w-5 text-[#8A6D46]" />
                <h2 className="font-display text-lg font-bold text-[#171717]">{item.title}</h2>
              </div>
              <p className="text-sm leading-relaxed text-[#777777]">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
