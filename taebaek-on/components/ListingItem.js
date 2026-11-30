'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { priceText } from '@/lib/data';
import { local, toggleFavorite } from '@/lib/client';
import { Photo } from './ui';

export function FavButton({ id }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(local.get('favorites', []).includes(id)), [id]);
  return (
    <button
      className={`heart ${on ? 'on' : ''}`}
      aria-label={on ? '찜 해제' : '찜하기'}
      onClick={e => { e.preventDefault(); e.stopPropagation(); setOn(toggleFavorite(id).includes(id)); }}
    >♥</button>
  );
}

export default function ListingItem({ l, compact = false }) {
  return (
    <Link href={`/listing/${l.id}`} className="item">
      <Photo tone={l.tone} label="사진" src={l.photo} style={{ width: compact ? 96 : 104, height: compact ? 96 : 104, flex: 'none' }} />
      <div className="grow">
        <div className="between">
          <span className="meta">{l.type} · {l.floor}층 · {l.area}㎡</span>
          <FavButton id={l.id} />
        </div>
        <div className="price">{priceText(l)}</div>
        <div className="desc">{(l.tags || []).join(' · ')}</div>
        <div className="meta" style={{ marginTop: 4 }}>{l.dong}{l.daysAgo !== undefined ? ` · ${l.daysAgo === 0 ? '오늘' : `${l.daysAgo}일 전`}` : ''}</div>
      </div>
    </Link>
  );
}
