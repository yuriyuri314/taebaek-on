'use client';

import Link from 'next/link';
import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LISTINGS } from '@/lib/data';
import { myListings } from '@/lib/client';
import { TabBar, DemoTag, useMounted } from '@/components/ui';
import ListingItem from '@/components/ListingItem';

// 업종 → 어울리는 공간 유형 (시연용 매핑)
const CAT_TYPES = {
  요식: ['상가'], 뷰티: ['상가'], 패션: ['상가'], 일반사무: ['사무실', '상가'], 의료: ['상가', '사무실'],
  건강: ['상가', '사무실'], 제조업: ['창고'], 숙박: ['빈집'], 유통: ['창고', '상가'], 건설: ['사무실', '창고'], 교육: ['상가', '사무실', '빈집'],
};
const TYPES = ['전체', '상가', '빈집', '창고', '사무실'];
const DEALS = ['전체', '월세', '전세', '매매'];

function ListInner() {
  const sp = useSearchParams();
  const mounted = useMounted();
  const cat = sp.get('cat');
  const [q, setQ] = useState(sp.get('q') || sp.get('dong') || '');
  const [type, setType] = useState('전체');
  const [deal, setDeal] = useState('전체');
  const [sort, setSort] = useState('최신순');

  const all = useMemo(() => [...(mounted ? myListings() : []), ...LISTINGS], [mounted]);
  const items = useMemo(() => {
    let r = all.filter(l =>
      (!q || l.dong.includes(q.trim()) || (l.tags || []).some(t => t.includes(q.trim()))) &&
      (type === '전체' || l.type === type) &&
      (deal === '전체' || l.deal === deal) &&
      (!cat || !CAT_TYPES[cat] || CAT_TYPES[cat].includes(l.type)));
    if (sort === '최신순') r = [...r].sort((a, b) => (a.daysAgo ?? 0) - (b.daysAgo ?? 0));
    if (sort === '넓은순') r = [...r].sort((a, b) => b.area - a.area);
    return r;
  }, [all, q, type, deal, sort, cat]);

  return (
    <main className="app with-tab">
      <div style={{ padding: '16px 20px 0' }}>
        <div className="searchbar">
          <span>⌕</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="지역 검색 (예: 태백시 황지동)" />
          {q && <button className="small" onClick={() => setQ('')}>✕</button>}
        </div>
        <div className="chips scroll" style={{ marginTop: 12 }}>
          {TYPES.map(t => <button key={t} className={`chip ${type === t ? 'on' : ''}`} onClick={() => setType(t)}>{t}</button>)}
          <span style={{ width: 1, background: 'var(--line)', flex: 'none' }} />
          {DEALS.slice(1).map(d => <button key={d} className={`chip ${deal === d ? 'on' : ''}`} onClick={() => setDeal(deal === d ? '전체' : d)}>{d}</button>)}
        </div>
        {cat && (
          <div className="row" style={{ marginTop: 10 }}>
            <span className="badge">{cat} 업종</span>
            <span className="small">{(CAT_TYPES[cat] || []).join('·')} 매물을 보여줘요</span>
            <Link href="/list" className="small" style={{ marginLeft: 'auto' }}>해제 ✕</Link>
          </div>
        )}
        <div className="between" style={{ padding: '14px 0 10px' }}>
          <span>매물 <b>{items.length}</b>개 <DemoTag /></span>
          <span className="row small">
            <select value={sort} onChange={e => setSort(e.target.value)} style={{ border: 'none', background: 'none', color: 'var(--ink-2)' }}>
              <option>최신순</option><option>넓은순</option>
            </select>
            · <Link href="/map">지도로 보기</Link>
          </span>
        </div>
      </div>
      <div className="hr" />
      {items.map(l => <ListingItem key={l.id} l={l} />)}
      {!items.length && <p className="muted" style={{ textAlign: 'center', padding: 40 }}>조건에 맞는 매물이 없어요</p>}
      <TabBar />
    </main>
  );
}

// 05 리스트
export default function ListPage() {
  return <Suspense><ListInner /></Suspense>;
}
