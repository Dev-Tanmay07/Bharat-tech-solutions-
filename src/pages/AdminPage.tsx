import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  CalendarClock,
  Laptop,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  Wrench,
} from 'lucide-react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';
import type {
  AccessoryProduct,
  AdminDashboardStats,
  BannerItem,
  Brand,
  Category,
  ContactMessage,
  LaptopProduct,
  RentalInterest,
  RepairRequest,
  ReviewItem,
  SiteSettings,
} from '../types/domain';
import { AdminAuthView } from '../components/admin/AdminAuthView';
import { AdminLaptopsTab } from '../components/admin/AdminLaptopsTab';
import { AdminAccessoriesTab } from '../components/admin/AdminAccessoriesTab';
import { AdminRepairsTab } from '../components/admin/AdminRepairsTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';

type AdminTab = 'overview' | 'laptops' | 'accessories' | 'repairs' | 'enquiries' | 'settings';

interface AdminDataPayload {
  stats: AdminDashboardStats;
  laptops: LaptopProduct[];
  accessories: AccessoryProduct[];
  brands: Brand[];
  categories: Category[];
  repairs: RepairRequest[];
  rentalInterest: RentalInterest[];
  contactMessages: ContactMessage[];
  reviews: ReviewItem[];
  banners: BannerItem[];
  settings: SiteSettings;
  activities: Array<{ id: string; action: string; actor: string; created_at: string }>;
}

export function AdminPage() {
  const { addToast } = useStore();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<{ email: string; full_name: string; mfa_enabled: boolean } | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDataPayload | null>(null);

  useEffect(() => {
    applyPageSeo({
      title: 'Administrator Dashboard — Bharat Tech Solutions',
      description: 'Internal store administration portal for Bharat Tech Solutions.',
    });
  }, []);

  const loadAdminOverview = useCallback(async () => {
    const res = await fetch('/api/admin/overview', { cache: 'no-store' });
    if (res.status === 401 || res.status === 403) {
      setAuthenticated(false);
      setData(null);
      return;
    }
    if (res.ok) {
      const payload = (await res.json()) as AdminDataPayload;
      setData(payload);
    }
  }, []);

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      const json = await res.json();
      if (json.authenticated && json.user) {
        setAuthenticated(true);
        setAdminUser(json.user);
        await loadAdminOverview();
      } else {
        setAuthenticated(false);
        setAdminUser(null);
      }
    } finally {
      setCheckingAuth(false);
    }
  }, [loadAdminOverview]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setAdminUser(null);
    setData(null);
    addToast('Signed out of administrator session.', 'info');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#17191C] flex items-center justify-center text-sm text-[#B8B8B8]">
        Verifying administrator session...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminAuthView onAuthenticated={checkSession} />;
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'laptops', label: 'Laptops', icon: <Laptop className="h-4 w-4" /> },
    { id: 'accessories', label: 'Accessories', icon: <Box className="h-4 w-4" /> },
    { id: 'repairs', label: 'Repairs', icon: <Wrench className="h-4 w-4" /> },
    { id: 'enquiries', label: 'Rental & Messages', icon: <Mail className="h-4 w-4" /> },
    { id: 'settings', label: 'Site Content & Policies', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F5F4F0] lg:flex">
      {/* Sidebar */}
      <aside className="w-full shrink-0 bg-[#17191C] text-white lg:w-64 lg:min-h-screen flex flex-col justify-between">
        <div>
          <div className="border-b border-[#22252A] px-6 py-5">
            <p className="font-display text-xs font-bold tracking-[0.08em] text-[#C4A47C]">
              BHARAT TECH SOLUTIONS
            </p>
            <p className="mt-1 text-sm font-semibold text-white">Store Admin Panel</p>
            <p className="mt-0.5 truncate text-xs text-[#B8B8B8]">{adminUser?.email}</p>
          </div>

          <nav aria-label="Admin Navigation" className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left text-xs font-semibold transition-colors ${
                    active ? 'bg-[#C4A47C] text-[#171717]' : 'text-[#B8B8B8] hover:bg-[#22252A] hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#22252A] p-4 space-y-2">
          <Link
            to="/"
            className="flex w-full items-center justify-center rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#E5E5E5] hover:bg-[#22252A]"
          >
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#22252A] px-3 py-2 text-xs font-semibold text-white hover:bg-red-900/60"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-[1200px] space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-5">
            <h1 className="font-display text-2xl font-bold text-[#171717]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <button
              type="button"
              onClick={loadAdminOverview}
              className="rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-semibold text-[#171717] hover:bg-[#F5F4F0]"
            >
              Refresh Data
            </button>
          </div>

          {!data ? (
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#777777]">
              Loading store database...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {[
                      ['Total Laptops', data.stats.totalLaptops],
                      ['Active Products', data.stats.activeProducts],
                      ['Total Accessories', data.stats.totalAccessories],
                      ['Out-of-Stock Items', data.stats.outOfStockProducts],
                      ['New Repair Enquiries', data.stats.newRepairEnquiries],
                      ['Pending Repairs', data.stats.pendingRepairs],
                      ['Completed Repairs', data.stats.completedRepairs],
                      ['Total Customers', data.stats.totalCustomers],
                      ['Rental Interest', data.stats.rentalInterestCount],
                      ['Unread Messages', data.stats.unreadMessages],
                    ].map(([label, val]) => (
                      <div key={String(label)} className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                        <p className="text-xs text-[#777777]">{label}</p>
                        <p className="mt-1 font-mono-num text-2xl font-bold text-[#171717]">{val}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
                      <h2 className="font-display text-base font-bold text-[#171717]">
                        Recent Database Activities
                      </h2>
                      <div className="divide-y divide-[#E5E5E5] text-xs">
                        {data.activities.slice(0, 8).map((act) => (
                          <div key={act.id} className="flex items-center justify-between gap-4 py-2.5">
                            <span className="text-[#171717] font-medium">{act.action}</span>
                            <span className="shrink-0 text-[#777777]">{act.actor}</span>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
                      <h2 className="font-display text-base font-bold text-[#171717]">
                        Inventory Stock Summary
                      </h2>
                      <div className="divide-y divide-[#E5E5E5] text-xs">
                        {data.laptops.slice(0, 6).map((l) => (
                          <div key={l.id} className="flex items-center justify-between gap-4 py-2.5">
                            <span className="truncate font-medium text-[#171717]">{l.name}</span>
                            <span className="font-mono-num shrink-0 text-[#777777]">
                              Qty: {l.stock_quantity} · {l.stock_status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {activeTab === 'laptops' && (
                <AdminLaptopsTab
                  laptops={data.laptops}
                  brands={data.brands}
                  categories={data.categories}
                  onRefresh={loadAdminOverview}
                />
              )}

              {activeTab === 'accessories' && (
                <AdminAccessoriesTab
                  accessories={data.accessories}
                  categories={data.categories}
                  onRefresh={loadAdminOverview}
                />
              )}

              {activeTab === 'repairs' && (
                <AdminRepairsTab repairs={data.repairs} onRefresh={loadAdminOverview} />
              )}

              {activeTab === 'enquiries' && (
                <div className="space-y-8">
                  <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <CalendarClock className="h-4 w-4 text-[#8A6D46]" />
                      <h2 className="font-display text-base font-bold text-[#171717]">
                        Laptop Rental Interest ({data.rentalInterest.length})
                      </h2>
                    </div>
                    {data.rentalInterest.length === 0 ? (
                      <p className="text-xs text-[#777777]">No rental interest registrations yet.</p>
                    ) : (
                      <div className="divide-y divide-[#E5E5E5] text-xs">
                        {data.rentalInterest.map((item) => (
                          <div key={item.id} className="py-3 flex flex-wrap justify-between gap-2">
                            <div>
                              <p className="font-semibold text-[#171717]">
                                {item.full_name} ({item.customer_type})
                              </p>
                              <p className="text-[#777777]">
                                {item.phone} · {item.email || 'No email'} · {item.duration_months}
                              </p>
                              {item.laptop_preference && (
                                <p className="mt-1 text-[#171717]">Spec: {item.laptop_preference}</p>
                              )}
                            </div>
                            <span className="font-mono-num text-[#777777]">
                              {item.created_at.slice(0, 10)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
                    <h2 className="font-display text-base font-bold text-[#171717]">
                      Contact Form Messages ({data.contactMessages.length})
                    </h2>
                    {data.contactMessages.length === 0 ? (
                      <p className="text-xs text-[#777777]">No contact messages submitted yet.</p>
                    ) : (
                      <div className="divide-y divide-[#E5E5E5] text-xs">
                        {data.contactMessages.map((msg) => (
                          <div key={msg.id} className="py-3 flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-1">
                              <p className="font-semibold text-[#171717]">
                                {msg.full_name} · {msg.subject}
                              </p>
                              <p className="text-[#777777]">
                                {msg.phone} · {msg.email || 'No email'}
                              </p>
                              <p className="text-[#171717]">{msg.message}</p>
                            </div>
                            <select
                              value={msg.status}
                              onChange={async (e) => {
                                await fetch(`/api/admin/contacts/${msg.id}`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ status: e.target.value }),
                                });
                                await loadAdminOverview();
                              }}
                              className="rounded border border-[#E5E5E5] bg-white px-2.5 py-1 text-xs"
                            >
                              <option value="Unread">Unread</option>
                              <option value="Replied">Replied</option>
                              <option value="Archived">Archived</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {activeTab === 'settings' && (
                <AdminSettingsTab
                  settings={data.settings}
                  banners={data.banners}
                  reviews={data.reviews}
                  mfaEnabled={Boolean(adminUser?.mfa_enabled)}
                  onRefresh={loadAdminOverview}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
