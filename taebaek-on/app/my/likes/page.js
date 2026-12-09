'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { LISTINGS } from '@/lib/data';
import { local } from '@/lib/client';
import { Shell, useBack } from '@/components/shell';
import { ListCard } from '@/components/filters';
import s from '../my.module.css';

function LikesInner() {
  const recent = useSearchParams().get('tab') === 'recent';
  const back = useBack('/my');
  const [ids, setIds] = useState(null);
  useEffect(() => {
    const load = () => setIds(local.get(recent ? 'recent' : 'favorites', []));
    load();
    // 찜 해제하면 목록에서 바로 빠지도록
    const t = setInterval(load, 600);
    return () => clearInterval(t);
  }, [recent]);
  const items = (ids || []).map(id => LISTINGS.find(l => l.id === id)).filter(Boolean);
  return (
    <Shell active="/my" className="gray">
      <div className={s.subHead}>
        <button className={s.backBtn} onClick={back} aria-label="뒤로"><ArrowLeft size={20} /></button>
        <div>
          <h1>{recent ? '최근 본 공간' : '찜한 공간'}</h1>
          <p>{recent ? `최근에 본 창업 공간 ${items.length}곳` : `관심 있는 창업 공간 ${items.length}곳`}</p>
        </div>
      </div>
      <div className={s.likeList}>
        {items.map(l => <ListCard key={l.id} l={l} compact from="list" />)}
        {ids && !items.length && (
          <p className={s.empty}>
            {recent ? '아직 둘러본 공간이 없어요.' : '아직 찜한 공간이 없어요.'}<br />
            <Link href="/list">창업 공간 둘러보기 →</Link>
          </p>
        )}
      </div>
    </Shell>
  );
}

// Figma: 마이_찜한공간 (363:1739)
export default function Likes() {
  return <Suspense><LikesInner /></Suspense>;
}
