import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AccessoryProduct,
  BannerItem,
  Brand,
  Category,
  LaptopProduct,
  ReviewItem,
  SiteSettings,
} from '../types/domain';
import { staticCatalog } from '../data/staticCatalog';
import { getLiveBusinessStatus, type LiveBusinessStatus } from '../utils/businessHours';
import { DEFAULT_BUSINESS_HOURS, OFFICIAL_ADDRESS, OFFICIAL_DIRECTIONS_URL, OFFICIAL_PHONE_DISPLAY, OFFICIAL_WHATSAPP_NUMBER } from '../utils/constants';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface StoreContextValue {
  loading: boolean;
  error: string | null;
  laptops: LaptopProduct[];
  accessories: AccessoryProduct[];
  brands: Brand[];
  categories: Category[];
  settings: SiteSettings;
  reviews: ReviewItem[];
  banners: BannerItem[];
  liveStatus: LiveBusinessStatus;
  toasts: ToastItem[];
  addToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  refreshCatalog: () => Promise<void>;
}

const FALLBACK_SETTINGS: SiteSettings = {
  id: 'default-settings',
  business_name: 'Bharat Tech Solutions',
  phone: OFFICIAL_PHONE_DISPLAY,
  whatsapp_number: OFFICIAL_WHATSAPP_NUMBER,
  address: OFFICIAL_ADDRESS,
  directions_url: OFFICIAL_DIRECTIONS_URL,
  maps_embed_query: 'Ground Floor, B-1East, Block B, East Vinod Nagar, New Delhi, Delhi 110091',
  hero_headline: 'Premium Technology. Smarter Choices.',
  hero_subheadline:
    'Discover quality-tested refurbished laptops, essential accessories, and reliable laptop repair services at Bharat Tech Solutions.',
  warranty_summary:
    'Every refurbished laptop includes a documented 3 to 6-month hardware store warranty covering motherboard, RAM, SSD, and functional components.',
  rental_coming_soon_enabled: true,
  rental_headline: 'Need a Laptop Without Buying One?',
  rental_subheading: 'Flexible laptop rental solutions are coming soon to Bharat Tech Solutions.',
  footer_tagline:
    'Quality-tested refurbished laptops, genuine accessories, and transparent component-level repair services in East Vinod Nagar, New Delhi.',
  social_links: { instagram: '', facebook: '', linkedin: '', youtube: '' },
  business_hours: DEFAULT_BUSINESS_HOURS,
  faqs: [],
  policies: {
    privacy_policy: '',
    terms_and_conditions: '',
    warranty_policy: '',
    return_and_refund_policy: '',
    shipping_policy: '',
  },
  updated_at: new Date().toISOString(),
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [laptops, setLaptops] = useState<LaptopProduct[]>([]);
  const [accessories, setAccessories] = useState<AccessoryProduct[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [now, setNow] = useState<Date>(() => new Date());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const apiAvailableRef = useRef(false);

  const addToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (res.status === 404 || (res.ok && !contentType.includes('application/json'))) {
        apiAvailableRef.current = false;
        setLaptops(staticCatalog.laptops);
        setAccessories(staticCatalog.accessories);
        setBrands(staticCatalog.brands);
        setCategories(staticCatalog.categories);
        setSettings(staticCatalog.settings);
        setReviews(staticCatalog.reviews);
        setBanners(staticCatalog.banners);
        setError(null);
        return;
      }
      if (!res.ok) throw new Error('Unable to load store catalog.');
      const data = await res.json();
      apiAvailableRef.current = true;
      setLaptops(data.laptops || []);
      setAccessories(data.accessories || []);
      setBrands(data.brands || []);
      setCategories(data.categories || []);
      if (data.settings) setSettings(data.settings);
      setReviews(data.reviews || []);
      setBanners(data.banners || []);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let es: EventSource | null = null;
    let cancelled = false;

    refreshCatalog().then(() => {
      if (cancelled || !apiAvailableRef.current) return;

      // Real-time SSE sync is only available when the API server is running.
      try {
        es = new EventSource('/api/events');
        es.addEventListener('catalog-updated', () => {
          refreshCatalog();
        });
        es.addEventListener('settings-updated', () => {
          refreshCatalog();
        });
      } catch {
        // Ignore if SSE unavailable
      }
    });

    // Automatic live Asia/Kolkata status refresh every 15s without page reload
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      es?.close();
    };
  }, [refreshCatalog]);

  const liveStatus = useMemo(
    () => getLiveBusinessStatus(now, settings.business_hours),
    [now, settings.business_hours],
  );

  return (
    <StoreContext.Provider
      value={{
        loading,
        error,
        laptops,
        accessories,
        brands,
        categories,
        settings,
        reviews,
        banners,
        liveStatus,
        toasts,
        addToast,
        dismissToast,
        refreshCatalog,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
