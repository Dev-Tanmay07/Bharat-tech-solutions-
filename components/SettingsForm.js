'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

function normalizePhone(n) {
  if (!n) return '';
  let digits = String(n).replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    digits = '91' + digits;
  }
  return digits;
}

export default function SettingsForm({ initialSettings = {} }) {
  const router = useRouter();

  const [formData, setFormData] = useState({
    shop_name: initialSettings.shop_name || 'Bharat Tech Solutions',
    whatsapp_number: initialSettings.whatsapp_number || '919773746917',
    phone: initialSettings.phone || '+91 97737 46917',
    address: initialSettings.address || '',
    email: initialSettings.email || '',
    hours: initialSettings.hours || '10 AM to 8 PM (Sunday closed)',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.shop_name.trim()) {
      setError('Shop name is required.');
      return;
    }

    const normalized = normalizePhone(formData.whatsapp_number);
    if (!normalized || normalized.length < 10) {
      setError('Please provide a valid 10-digit WhatsApp number.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          whatsapp_number: normalized,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update settings.');
      }

      setFormData((prev) => ({
        ...prev,
        whatsapp_number: normalized,
      }));
      setSuccess('Shop settings saved successfully! WhatsApp link and contact details are updated across the whole website.');
      router.refresh();
    } catch (err) {
      console.error('Settings save error:', err);
      setError(err.message || 'Error occurred while saving settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px' }}>
        Shop Settings & Contact Information
      </h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
        Changing the WhatsApp number here immediately updates all WhatsApp order buttons and repair links across the website.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="form-group">
        <label className="form-label" htmlFor="shop_name">
          Shop / Business Name *
        </label>
        <input
          id="shop_name"
          name="shop_name"
          type="text"
          className="form-control"
          value={formData.shop_name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-row form-row-2">
        <div className="form-group">
          <label className="form-label" htmlFor="whatsapp_number">
            WhatsApp Order Number * (10 digits, +91 added automatically)
          </label>
          <input
            id="whatsapp_number"
            name="whatsapp_number"
            type="text"
            className="form-control"
            placeholder="e.g. 9773746917 or 919773746917"
            value={formData.whatsapp_number}
            onChange={handleChange}
            required
          />
          <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
            Current normalized format: {normalizePhone(formData.whatsapp_number) || 'None'}
          </small>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="phone">
            Display Phone Number (Calls)
          </label>
          <input
            id="phone"
            name="phone"
            type="text"
            className="form-control"
            placeholder="+91 97737 46917"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="email">
          Email Address (Optional)
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className="form-control"
          placeholder="contact@bharattechsolutions.in"
          value={formData.email}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="address">
          Shop Address & Landmarks
        </label>
        <textarea
          id="address"
          name="address"
          rows={3}
          className="form-control"
          placeholder="Shop No., Complex, Street, City, State, PIN"
          value={formData.address}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="hours">
          Opening Hours
        </label>
        <input
          id="hours"
          name="hours"
          type="text"
          className="form-control"
          placeholder="10 AM to 8 PM (Sunday closed)"
          value={formData.hours}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginTop: '28px' }}>
        <button type="submit" disabled={saving} className="btn btn-primary" style={{ minWidth: '160px' }}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}
