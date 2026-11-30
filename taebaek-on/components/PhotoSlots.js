'use client';

import { useState } from 'react';
import { resizeImage } from '@/lib/client';

// photos: { [label]: { dataUrl, data, mimeType } | null }
export default function PhotoSlots({ labels, photos, onChange }) {
  const [err, setErr] = useState('');

  async function pick(label, file) {
    setErr('');
    if (!file) return;
    try {
      const img = await resizeImage(file);
      onChange({ ...photos, [label]: img });
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <>
      <div className="slots">
        {labels.map(label => {
          const p = photos[label];
          return (
            <label key={label} className="slot">
              {p ? (
                <>
                  <img src={p.dataUrl} alt={`${label} 사진`} />
                  <span className="badge slot-tag">{label}</span>
                  <button
                    type="button"
                    className="slot-x"
                    aria-label={`${label} 사진 삭제`}
                    onClick={e => { e.preventDefault(); onChange({ ...photos, [label]: null }); }}
                  >✕</button>
                </>
              ) : (
                <>
                  <span className="plus">+</span>
                  <span>{label}</span>
                </>
              )}
              <input type="file" accept="image/*" onChange={e => { pick(label, e.target.files?.[0]); e.target.value = ''; }} />
            </label>
          );
        })}
      </div>
      {err && <p className="error" style={{ marginTop: 10 }}>{err}</p>}
    </>
  );
}

export function photosToPayload(photos) {
  return Object.entries(photos)
    .filter(([, p]) => p)
    .map(([label, p]) => ({ label, data: p.data, mimeType: p.mimeType }));
}
