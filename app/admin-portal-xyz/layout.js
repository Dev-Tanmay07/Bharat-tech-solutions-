import Link from 'next/link';
import LogoutButton from '@/components/LogoutButton';
import { isOwner } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Portal | Bharat Tech Solutions',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }) {
  const loggedIn = await isOwner();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
      {loggedIn && (
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <Link
              href="/admin-portal-xyz"
              style={{ fontWeight: 800, fontSize: '1.1rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <span style={{ background: '#e36414', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>
                ADMIN
              </span>
              <span>Bharat Tech Portal</span>
            </Link>

            <nav className="admin-nav">
              <Link href="/admin-portal-xyz" className="admin-nav-link">
                All Laptops
              </Link>
              <Link href="/admin-portal-xyz/products/new" className="admin-nav-link">
                + Add Laptop
              </Link>
              <Link href="/admin-portal-xyz/settings" className="admin-nav-link">
                Shop Settings
              </Link>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Link
              href="/"
              target="_blank"
              style={{ fontSize: '0.85rem', color: '#94a3b8', textDecoration: 'underline' }}
            >
              View Public Site ↗
            </Link>
            <LogoutButton />
          </div>
        </header>
      )}

      <main style={{ flex: 1, padding: '32px 20px' }}>{children}</main>
    </div>
  );
}
