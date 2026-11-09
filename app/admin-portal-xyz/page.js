import Link from 'next/link';
import AdminRowActions from '@/components/AdminRowActions';
import AdminLoginForm from '@/components/AdminLoginForm';
import { isOwner } from '@/lib/auth';
import { getProducts } from '@/lib/products';
import { formatRupees } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const loggedIn = await isOwner();

  // If not authenticated, render login form directly at /admin
  if (!loggedIn) {
    return <AdminLoginForm />;
  }

  const products = await getProducts({ limit: 500 });

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            Laptops Inventory
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage refurbished laptops, pricing, stock availability, and home page feature status.
          </p>
        </div>

        <Link href="/admin-portal-xyz/products/new" className="btn btn-primary">
          + Add New Laptop
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '70px' }}>Photo</th>
                <th>Laptop Details</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Status</th>
                <th>Featured</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const photoUrl = Array.isArray(product.photos) && product.photos.length > 0 ? product.photos[0] : null;
                return (
                  <tr key={product.id}>
                    <td>
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt=""
                          className="admin-thumb"
                        />
                      ) : (
                        <div className="admin-thumb" style={{ fontSize: '1.5rem' }}>
                          💻
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: '2px' }}>
                        <Link href={`/laptops/${product.id}`} target="_blank" style={{ textDecoration: 'underline' }}>
                          {product.name}
                        </Link>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {[product.processor, product.ram, product.storage].filter(Boolean).join(' • ')}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{product.brand}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                        {formatRupees(product.price)}
                      </span>
                    </td>
                    <td>
                      {product.in_stock ? (
                        <span className="badge badge-in-stock">In Stock</span>
                      ) : (
                        <span className="badge badge-sold">Sold Out</span>
                      )}
                    </td>
                    <td>
                      {product.featured ? (
                        <span className="badge badge-featured">Yes (Home)</span>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>No</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <AdminRowActions product={product} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h2 className="empty-state-title">No Laptops in Database</h2>
          <p className="empty-state-desc">
            Your inventory is currently empty. Run <code>npm run seed</code> or click below to add your first laptop listing.
          </p>
          <Link href="/admin-portal-xyz/products/new" className="btn btn-primary">
            + Add First Laptop
          </Link>
        </div>
      )}
    </div>
  );
}
