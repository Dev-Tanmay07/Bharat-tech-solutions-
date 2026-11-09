import Link from 'next/link';

export const metadata = {
  title: '404 - Page Not Found | Bharat Tech Solutions',
};

export default function RootNotFound() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '75vh',
        padding: '32px 16px',
        textAlign: 'center',
      }}
    >
      <div
        className="form-card"
        style={{
          maxWidth: '520px',
          boxShadow: 'var(--shadow-hover)',
          padding: '40px 24px',
        }}
      >
        <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>⚠️</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
          404 - Page Not Found
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.5 }}>
          The page you are looking for does not exist, has been removed, or is permanently inaccessible.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <Link href="/" className="btn btn-primary">
            Back to Store Home
          </Link>
          <Link href="/laptops" className="btn btn-outline">
            Browse Laptops
          </Link>
        </div>
      </div>
    </div>
  );
}
