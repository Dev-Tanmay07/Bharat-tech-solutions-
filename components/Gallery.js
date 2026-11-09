'use client';

import { useState } from 'react';

export default function Gallery({ photos = [], title = 'Refurbished Laptop' }) {
  const validPhotos = Array.isArray(photos) ? photos.filter(Boolean) : [];
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (validPhotos.length === 0) {
    return (
      <div className="gallery-main" aria-label="No photos available">
        <div style={{ fontSize: '6rem', userSelect: 'none' }}>💻</div>
      </div>
    );
  }

  const currentPhoto = validPhotos[selectedIndex] || validPhotos[0];

  return (
    <div>
      <div className="gallery-main">
        <img
          src={currentPhoto}
          alt={`${title} - Photo ${selectedIndex + 1}`}
          loading="eager"
        />
      </div>

      {validPhotos.length > 1 && (
        <div className="gallery-thumbs" role="tablist" aria-label="Product image thumbnails">
          {validPhotos.map((photo, idx) => (
            <button
              key={idx}
              type="button"
              className={`thumb-btn ${idx === selectedIndex ? 'active' : ''}`}
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View photo ${idx + 1}`}
              role="tab"
              aria-selected={idx === selectedIndex}
            >
              <img src={photo} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
