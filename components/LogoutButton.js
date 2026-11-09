'use client';

import { useState } from 'react';

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
      });
      window.location.href = '/admin-portal-xyz';
    } catch (err) {
      console.error('Logout error:', err);
      window.location.href = '/admin-portal-xyz';
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="btn btn-sm btn-outline"
      style={{
        color: '#f87171',
        borderColor: '#f87171',
      }}
    >
      {loading ? 'Logging out...' : 'Log Out'}
    </button>
  );
}
