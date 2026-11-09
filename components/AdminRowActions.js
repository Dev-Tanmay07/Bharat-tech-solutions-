'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminRowActions({ product }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const toggleStock = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ in_stock: !product.in_stock }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Failed to update stock status.');
      } else {
        router.refresh();
      }
    } catch {
      alert('Network error while updating stock status.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (loading) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Failed to delete product.');
      } else {
        router.refresh();
      }
    } catch {
      alert('Network error while deleting product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <Link href={`/admin-portal-xyz/products/${product.id}`} className="btn btn-sm btn-outline">
        Edit
      </Link>

      <button
        type="button"
        onClick={toggleStock}
        disabled={loading}
        className={`btn btn-sm ${product.in_stock ? 'btn-outline' : 'btn-primary'}`}
        style={{
          borderColor: product.in_stock ? '#64748b' : undefined,
          color: product.in_stock ? '#475569' : undefined,
        }}
      >
        {product.in_stock ? 'Mark Sold' : 'Back in Stock'}
      </button>

      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="btn btn-sm btn-danger"
      >
        Delete
      </button>
    </div>
  );
}
