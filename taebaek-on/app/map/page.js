'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { LISTINGS, priceText } from '@/lib/data';
import { TabBar, DemoTag } from '@/components/ui';
import ListingItem from '@/components/ListingItem';

const USES = [
  { name: '근린생활시설', desc: '일반음식점, 카페, 미용실 등', types: ['상가', '사무실'] },
  { name: '단독주택', desc: '빈집 활용 (용도 변경은 별도 확인)', types: ['빈집'] },
  { name: '창고시설', desc: '작업장·공방 등 (허가 여부 별도 확인)', types: ['창고'] },
];
const DEALS = ['월세', '전세', '매매'];

// 03 지도 · 필터 / 04 지도 핀 선택
export default function MapPage() {
  const [panel, setPanel] = useState(null);
  const [uses, setUses] = useState(['근린생활시설']);
  const [draftUses, setDraftUses] = useState(['근린생활시설']);
  const [deals, setDeals] = useState([]);
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const types = USES.filter(u => uses.includes(u.name)).flatMap(u => u.types);
    return LISTINGS.filter(l => (!types.length || types.includes(l.type)) && (!deals.length || deals.includes(l.deal)));
  }, [uses, deals]);

  const sel = selected ? filtered.filter(l => l.dong === selected) : [];
  const groups = useMemo(() => {
    const g = {};
    filtered.forEach(l => { (g[l.dong] ||= []).push(l); });
    return Object.entries(g);
  }, [filtered]);

  return (
    <main className="app with-tab" style={{ height: '100dvh', overflow: 'hidden' }}>
      <div className="map" style={{ position: 'absolute', inset: 0 }}>
        <div className="road" style={{ left: 0, right: 0, top: '44%', height: 18 }} />
        <div className="road" style={{ top: 0, bottom: 0, left: '46%', width: 16 }} />
        <p className="small" style={{ position: 'absolute', top: '56%', width: '100%', textAlign: 'center' }}>지도 영역 (태백시 · 지도 API 연결 전 시연 화면)</p>
        {groups.map(([dong, ls]) => {
          const x = ls.reduce((a, l) => a + l.x, 0) / ls.length;
          const y = ls.reduce((a, l) => a + l.y, 0) / ls.length;
          return ls.length > 1 ? (
            <button key={dong} className="cluster" style={{ left: `${x}%`, top: `${y}%` }} onClick={() => { setSelected(dong); setPanel(null); }} aria-label={`${dong} 매물 ${ls.length}개`}>{ls.length}</button>
          ) : (
            <button key={dong} className={`pin ${selected === dong ? 'sel' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => { setSelected(dong); setPanel(null); }}>
              {priceText(ls[0])}{selected === dong ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      <div style={{ position: 'relative', zIndex: 21, padding: '16px 16px 0' }}>
        <div className="searchbar"><span>⌕</span><input placeholder="지역 / 동 검색" readOnly /></div>
        <div className="chips scroll" style={{ marginTop: 10 }}>
          <button className={`chip ${deals.length ? 'on' : ''}`} onClick={() => setPanel(panel === 'deal' ? null : 'deal')}>거래유형 ▾</button>
          <button className={`chip ${uses.length ? 'on' : ''}`} onClick={() => { setDraftUses(uses); setPanel(panel === 'use' ? null : 'use'); }}>건물 용도 ▾</button>
          <Link href="/list" className="chip">가격 ▾</Link>
          <Link href="/list" className="chip">구조/면적 ▾</Link>
          <Link href="/list" className="chip">층수 ▾</Link>
        </div>
      </div>

      {panel === 'use' && (
        <div className="panel">
          <div className="h2" style={{ marginBottom: 14 }}>건물 용도</div>
          {USES.map(u => (
            <label key={u.name} className="check" style={{ borderBottom: 'none', padding: '8px 0' }}>
              <input type="checkbox" checked={draftUses.includes(u.name)} onChange={() => setDraftUses(d => d.includes(u.name) ? d.filter(x => x !== u.name) : [...d, u.name])} />
              <span><b>{u.name}</b><br /><span className="small">{u.desc}</span></span>
            </label>
          ))}
          <p className="small" style={{ margin: '8px 0 14px' }}>건물 용도는 등록 정보 기준이며, 사진으로 확정하지 않아요.</p>
          <div className="row">
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setDraftUses([])}>초기화</button>
            <button className="btn btn-primary" style={{ flex: 2 }} onClick={() => { setUses(draftUses); setPanel(null); setSelected(null); }}>적용하기</button>
          </div>
        </div>
      )}
      {panel === 'deal' && (
        <div className="panel">
          <div className="h2" style={{ marginBottom: 14 }}>거래 유형</div>
          <div className="chips">
            {DEALS.map(d => (
              <button key={d} className={`chip ${deals.includes(d) ? 'on' : ''}`} onClick={() => setDeals(x => x.includes(d) ? x.filter(y => y !== d) : [...x, d])}>{d}</button>
            ))}
          </div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => { setPanel(null); setSelected(null); }}>적용하기</button>
        </div>
      )}

      {!selected && (
        <Link href="/list" className="chip" style={{ position: 'fixed', bottom: 'calc(var(--tabbar-h) + 18px)', left: 'max(16px, calc(50% - 199px))', zIndex: 24, boxShadow: '0 2px 8px rgba(0,0,0,.1)' }}>
          이 지역 매물 {filtered.length}개 · 목록보기
        </Link>
      )}

      {selected && (
        <div className="sheet">
          <div className="grab" />
          <div className="between" style={{ padding: '8px 20px 4px' }}>
            <span className="h2">{selected} 매물 {sel.length}개</span>
            <div className="row"><DemoTag /><button className="small" onClick={() => setSelected(null)}>닫기 ✕</button></div>
          </div>
          {sel.map(l => <ListingItem key={l.id} l={l} compact />)}
        </div>
      )}
      <TabBar />
    </main>
  );
}
