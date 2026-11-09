import Link from 'next/link';

export default function LaptopNotFound() {
  return (
    <div className="section">
      <div className="container">
        <div className="empty-state" style={{ maxWidth: '600px', margin: '40px auto' }}>
          <div className="empty-state-icon">⚠️</div>
          <h1 className="empty-state-title" style={{ fontSize: '1.8rem' }}>
            Laptop Not Found
          </h1>
          <p className="empty-state-desc">
            The laptop you are looking for does not exist, the ID was invalid, or the listing has been removed from our inventory.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', marginTop: '24px' }}>
            <Link href="/laptops" className="btn btn-primary">
              Browse Available Laptops
            </Link>
            <Link href="/" className="btn btn-outline">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
