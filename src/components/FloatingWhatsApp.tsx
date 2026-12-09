import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useRouter } from '../lib/router';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function FloatingWhatsApp() {
  const { settings } = useStore();
  const { pathname } = useRouter();

  // Hide on admin dashboard so it never interferes with admin table controls
  if (pathname.startsWith('/admin')) return null;

  return (
    <a
      href={buildGeneralWhatsAppUrl(
        settings.whatsapp_number,
        'Hello Bharat Tech Solutions! I would like to enquire about a refurbished laptop, accessory, or repair service.',
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Bharat Tech Solutions on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-4 right-3 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#17191C]/92 text-white shadow-xl backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#22252A] sm:bottom-5 sm:right-3.5"
    >
      <MessageCircle className="h-5 w-5 text-[#C4A47C]" />
    </a>
  );
}
