'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { applyFilter, pinText } from '@/lib/data';
import { useAllListings } from '@/lib/client';
import { CATEGORY_FILTERS } from '@/lib/content';
import { Shell } from '@/components/shell';
import { FilterBar, MapCard, EMPTY_FILTER } from '@/components/filters';
import s from './map.module.css';

const PEEK = 32; // 접힌 바텀시트 높이: 손잡이 줄만 보임 (팀 피드백 — 형광펜 표시 영역)

function MapInner() {
  const sp = useSearchParams();
  const cat = sp.get('cat');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(() => {
    const c = cat && CATEGORY_FILTERS[cat];
    return c ? { ...EMPTY_FILTER, area: c.area, floor: c.floor } : EMPTY_FILTER;
  });
  const [open, setOpen] = useState(null);
  const [pinKey, setPinKey] = useState(null);

  const all = useAllListings();
  const list = useMemo(() => applyFilter(all, filter, query), [all, filter, query]);
  const pins = useMemo(() => {
    const g = new Map();
    list.forEach(l => { const k = (l.mine ? 'mine:' + l.id : l.pin.join(',')); if (!g.has(k)) g.set(k, []); g.get(k).push(l); });
    return [...g.entries()];
  }, [list]);
  const keyOf = l => (l.mine ? 'mine:' + l.id : l.pin.join(','));
  const shown = pinKey ? list.filter(l => keyOf(l) === pinKey) : list;
  useEffect(() => { if (pinKey && !pins.some(([k]) => k === pinKey)) setPinKey(null); }, [pins, pinKey]);

  // ---- 바텀시트 드래그 ----
  const [maxH, setMaxH] = useState(520);
  const [height, setHeight] = useState(PEEK);
  const drag = useRef(null);
  const [dragging, setDragging] = useState(false);
  // 시트를 끝까지 올려도 검색·필터 영역(분야 안내 문구 포함) 아래에서 멈추게
  const barRef = useRef(null);
  useEffect(() => {
    const calc = () => {
      const barBottom = barRef.current ? barRef.current.getBoundingClientRect().bottom : 58 + 124;
      setMaxH(Math.max(PEEK + 80, window.innerHeight - 98 - barBottom - 4));
    };
    calc();
    window.addEventListener('resize', calc);
    const ro = typeof ResizeObserver !== 'undefined' && barRef.current ? new ResizeObserver(calc) : null;
    if (ro) ro.observe(barRef.current);
    return () => { window.removeEventListener('resize', calc); ro?.disconnect(); };
  }, []);
  useEffect(() => { setHeight(h => (h > PEEK ? Math.min(h, maxH) : h)); }, [maxH]);
  const expanded = height > PEEK + 20;
  function onDown(e) {
    drag.current = { y: e.clientY, h: height, moved: false };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    if (!drag.current) return;
    const dy = drag.current.y - e.clientY;
    if (Math.abs(dy) > 3) drag.current.moved = true;
    setHeight(Math.min(maxH, Math.max(PEEK, drag.current.h + dy)));
  }
  function onUp() {
    if (!drag.current) return;
    const { moved, h } = drag.current;
    drag.current = null;
    setDragging(false);
    if (!moved) { setHeight(h > PEEK + 20 ? PEEK : maxH); return; }
    setHeight(height > (PEEK + maxH) / 2 ? maxH : PEEK);
  }

  return (
    <Shell header={false} active="/map" className={s.page} style={{ height: '100dvh', overflow: 'hidden' }}>
      <div className={s.mapArea} onPointerDown={() => setOpen(null)}>
        <div className={s.mapImg}>
          <img src="/img/map.jpg" alt="태백시 황지동 일대 지도 (시연용 이미지)" draggable={false} />
          {pins.map(([k, ls]) => (
            <button
              key={k}
              className={`${s.pin} ${ls[0].mine ? s.pinMine : ''} ${pinKey === k ? s.pinOn : ''}`}
              style={{ left: ls[0].pin[0], top: ls[0].pin[1] }}
              onPointerDown={e => e.stopPropagation()}
              onClick={() => { setPinKey(pinKey === k ? null : k); setHeight(maxH); }}
              aria-label={`${ls[0].dong} 매물 ${ls.length}개`}
            >
              {ls[0].mine ? '내 공간' : pinText(ls[0])}
            </button>
          ))}
        </div>
      </div>

      <div className={s.barWrap} ref={barRef}>
        <FilterBar query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} open={open} setOpen={setOpen} />
        {cat && CATEGORY_FILTERS[cat] && <p className={s.catNote}>‘{cat}’ 분야에 맞춘 면적·층수 조건이 적용됐어요</p>}
      </div>

      <section
        className={`${s.sheet} ${dragging ? s.dragging : ''}`}
        style={{ height }}
        aria-label="이 지역 창업 공간 목록"
      >
        <div className={s.handleArea} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <span className={s.handle} />
          <div className={s.sheetHead}>
            <h2>이 지역 창업 공간</h2>
            {pinKey
              ? <button className={s.clear} onPointerDown={e => e.stopPropagation()} onClick={() => setPinKey(null)}>전체 보기 <X size={14} /></button>
              : null}
          </div>
        </div>
        <div className={s.cards} style={{ overflowY: expanded ? 'auto' : 'hidden' }}>
          {shown.map(l => <MapCard key={l.id} l={l} />)}
          {!shown.length && <p className={s.empty}>조건에 맞는 공간이 없어요. 필터를 조정해 보세요.</p>}
        </div>
      </section>
    </Shell>
  );
}

// Figma: 지도 (363:798) + Sidebar 바텀시트 (363:816) + 필터 패널
export default function MapPage() {
  return <Suspense><MapInner /></Suspense>;
}
