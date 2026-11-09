'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ProductForm({ initialProduct = null }) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct && initialProduct.id);

  const [formData, setFormData] = useState({
    name: initialProduct?.name || '',
    brand: initialProduct?.brand || '',
    processor: initialProduct?.processor || '',
    ram: initialProduct?.ram || '',
    storage: initialProduct?.storage || '',
    display: initialProduct?.display || '',
    condition: initialProduct?.condition || 'Good',
    warranty: initialProduct?.warranty || '',
    price: initialProduct?.price != null ? String(initialProduct.price) : '',
    description: initialProduct?.description || '',
    in_stock: initialProduct?.in_stock !== undefined ? Boolean(initialProduct.in_stock) : true,
    featured: Boolean(initialProduct?.featured),
  });

  const [photos, setPhotos] = useState(
    Array.isArray(initialProduct?.photos) ? initialProduct.photos : []
  );
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Shrink image using client canvas (max 1600px, JPEG quality 0.82)
  const compressImage = (file) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const MAX_DIM = 1600;
        let { width, height } = img;

        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Canvas compression failed'));
            }
          },
          'image/jpeg',
          0.82
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Failed to read image file'));
      };

      img.src = objectUrl;
    });
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (photos.length + files.length > 8) {
      setError(`You can only have up to 8 photos per laptop. You currently have ${photos.length}.`);
      return;
    }

    setUploading(true);
    setError('');
    const newUploadedUrls = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgress(`Compressing and uploading image ${i + 1} of ${files.length}...`);

        // Compress in browser
        const compressedBlob = await compressImage(file);

        // Upload
        const uploadForm = new FormData();
        uploadForm.append('file', compressedBlob, `photo_${Date.now()}.jpg`);

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: uploadForm,
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Upload failed for ${file.name}`);
        }

        if (data.url) {
          newUploadedUrls.push(data.url);
        }
      }

      setPhotos((prev) => [...prev, ...newUploadedUrls]);
      setSuccess(`Successfully uploaded ${newUploadedUrls.length} photo(s).`);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Error occurred while uploading photos.');
    } finally {
      setUploading(false);
      setUploadProgress('');
      e.target.value = '';
    }
  };

  const makeMainPhoto = (index) => {
    if (index <= 0 || index >= photos.length) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const selected = copy.splice(index, 1)[0];
      return [selected, ...copy];
    });
  };

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name.trim()) {
      setError('Laptop name is required.');
      return;
    }
    if (!formData.brand.trim()) {
      setError('Brand is required.');
      return;
    }
    const priceNum = parseInt(formData.price, 10);
    if (isNaN(priceNum) || priceNum < 0) {
      setError('Price must be a valid positive number in Rupees.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        price: priceNum,
        photos,
      };

      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct.id}`
        : '/api/admin/products';

      const res = await fetch(endpoint, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save laptop.');
      }

      setSuccess(isEditing ? 'Laptop updated successfully!' : 'Laptop added successfully!');
      setTimeout(() => {
        router.push('/admin-portal-xyz');
        router.refresh();
      }, 800);
    } catch (err) {
      console.error('Save error:', err);
      setError(err.message || 'Error saving laptop.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>
          {isEditing ? `Edit Laptop #${initialProduct.id}` : 'Add New Refurbished Laptop'}
        </h2>
        <Link href="/admin-portal-xyz" className="btn btn-sm btn-outline">
          Back to List
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="form-row form-row-2">
        <div className="form-group">
          <label className="form-label" htmlFor="name">
            Laptop Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            className="form-control"
            placeholder="e.g. Dell Latitude 5490 Business Edition"
            value={formData.name}
            onChange={handleChange}
            required
            maxLength={150}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="brand">
            Brand *
          </label>
          <input
            id="brand"
            name="brand"
            type="text"
            className="form-control"
            placeholder="e.g. Dell, HP, Lenovo, Apple"
            value={formData.brand}
            onChange={handleChange}
            required
            maxLength={50}
          />
        </div>
      </div>

      <div className="form-row form-row-3">
        <div className="form-group">
          <label className="form-label" htmlFor="processor">
            Processor
          </label>
          <input
            id="processor"
            name="processor"
            type="text"
            className="form-control"
            placeholder="e.g. Intel Core i5 8th Gen"
            value={formData.processor}
            onChange={handleChange}
            maxLength={100}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ram">
            RAM
          </label>
          <input
            id="ram"
            name="ram"
            type="text"
            className="form-control"
            placeholder="e.g. 16GB DDR4"
            value={formData.ram}
            onChange={handleChange}
            maxLength={50}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="storage">
            Storage
          </label>
          <input
            id="storage"
            name="storage"
            type="text"
            className="form-control"
            placeholder="e.g. 512GB NVMe SSD"
            value={formData.storage}
            onChange={handleChange}
            maxLength={50}
          />
        </div>
      </div>

      <div className="form-row form-row-3">
        <div className="form-group">
          <label className="form-label" htmlFor="display">
            Display Size & Type
          </label>
          <input
            id="display"
            name="display"
            type="text"
            className="form-control"
            placeholder="e.g. 14.0-inch FHD IPS"
            value={formData.display}
            onChange={handleChange}
            maxLength={50}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="condition">
            Condition
          </label>
          <select
            id="condition"
            name="condition"
            className="form-control"
            value={formData.condition}
            onChange={handleChange}
          >
            <option value="Excellent">Excellent (Grade A+)</option>
            <option value="Good">Good (Grade A)</option>
            <option value="Fair">Fair (Grade B)</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="warranty">
            Warranty
          </label>
          <input
            id="warranty"
            name="warranty"
            type="text"
            className="form-control"
            placeholder="e.g. 6 Months Replacement Warranty"
            value={formData.warranty}
            onChange={handleChange}
            maxLength={100}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="price">
          Price (₹ in Rupees) *
        </label>
        <input
          id="price"
          name="price"
          type="number"
          min="0"
          max="10000000"
          step="1"
          className="form-control"
          placeholder="e.g. 21500"
          value={formData.price}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="description">
          Detailed Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          className="form-control"
          placeholder="Mention condition highlights, battery life, included original charger, and any special ports/features..."
          value={formData.description}
          onChange={handleChange}
          maxLength={2000}
        />
      </div>

      {/* Photo Upload Section */}
      <div className="form-group">
        <label className="form-label">
          Photos (Up to 8 photos, automatically compressed for mobile)
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handlePhotoUpload}
          disabled={uploading || photos.length >= 8}
          className="form-control"
        />
        {uploading && <p style={{ fontSize: '0.85rem', color: 'var(--accent)', marginTop: '6px' }}>{uploadProgress}</p>}

        {photos.length > 0 && (
          <div className="photo-preview-grid">
            {photos.map((url, idx) => (
              <div key={idx} className={`photo-preview-card ${idx === 0 ? 'main-photo' : ''}`}>
                <img src={url} alt={`Upload preview ${idx + 1}`} />
                {idx === 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '4px',
                      left: '4px',
                      background: 'var(--accent)',
                      color: '#ffffff',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    Main
                  </span>
                )}
                <div className="photo-preview-actions">
                  {idx > 0 && (
                    <button type="button" onClick={() => makeMainPhoto(idx)}>
                      Make Main
                    </button>
                  )}
                  <button type="button" onClick={() => removePhoto(idx)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status Flags */}
      <div style={{ display: 'flex', gap: '24px', margin: '24px 0' }}>
        <label className="checkbox-group">
          <input
            type="checkbox"
            name="in_stock"
            checked={formData.in_stock}
            onChange={handleChange}
          />
          <span style={{ fontWeight: 600 }}>In Stock (Available for purchase)</span>
        </label>

        <label className="checkbox-group">
          <input
            type="checkbox"
            name="featured"
            checked={formData.featured}
            onChange={handleChange}
          />
          <span style={{ fontWeight: 600 }}>Show on Home Page (Featured)</span>
        </label>
      </div>

      <div style={{ display: 'flex', gap: '14px', marginTop: '24px' }}>
        <button type="submit" disabled={saving || uploading} className="btn btn-primary" style={{ minWidth: '150px' }}>
          {saving ? 'Saving...' : isEditing ? 'Update Laptop' : 'Add Laptop'}
        </button>
        <Link href="/admin-portal-xyz" className="btn btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
