'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Search, ChevronDown, RotateCcw, Check, MapPin } from 'lucide-react';
import { AREA_OPTIONS, DEAL_TYPES, FLOOR_OPTIONS, PRICE_MAX, USE_OPTIONS, EMPTY_FILTER, filterCounts, fmtMan, metaText, priceText, imgOf } from '@/lib/data';
import { LikeButton } from './shell';
import s from './filters.module.css';

const CHIPS = [
  { key: 'price', label: '가격' },
  { key: 'area', label: '면적' },
  { key: 'floor', label: '층수' },
  { key: 'use', label: '건물용도' },
];

function OptionChips({ options, value, onToggle }) {
  return (
    <div className={s.opts}>
      {options.map(o => {
        const on = value.includes(o);
        return (
          <button key={o} className={`${s.opt} ${on ? s.optOn : ''}`} aria-pressed={on} onClick={() => onToggle(o)}>
            {on && <Check size={14} strokeWidth={2.4} />}{o}
          </button>
        );
      })}
    </div>
  );
}

function Panel({ kind, filter, setFilter }) {
  const toggle = key => v => setFilter(f => ({ ...f, [key]: f[key].includes(v) ? f[key].filter(x => x !== v) : [...f[key], v] }));
  const reset = () => {
    if (kind === 'price') setFilter(f => ({ ...f, deal: [], priceMax: PRICE_MAX }));
    else setFilter(f => ({ ...f, [kind]: [] }));
  };
  const title = { price: '가격', area: '전용 면적', floor: '희망 층수', use: '건물 용도' }[kind];
  const pct = (filter.priceMax / PRICE_MAX) * 100;
  return (
    <div className={`${s.panel} fade-in`} onClick={e => e.stopPropagation()}>
      <div className={s.panelHead}>
        <h3>{title}</h3>
        <button className={s.reset} onClick={reset}><RotateCcw size={14} />초기화</button>
      </div>
      {kind === 'price' && (
        <>
          <OptionChips options={DEAL_TYPES} value={filter.deal} onToggle={toggle('deal')} />
          <div className={s.range}>
            <div className={s.rangeHead}>
              <span>희망 가격 상한</span>
              <b>{filter.priceMax >= PRICE_MAX ? '제한 없음' : `${filter.priceMax.toLocaleString()}만원`}</b>
            </div>
            <input
              type="range" min={500} max={PRICE_MAX} step={500} value={filter.priceMax}
              onChange={e => setFilter(f => ({ ...f, priceMax: Number(e.target.value) }))}
              style={{ '--pct': `${pct}%` }} className={s.slider} aria-label="희망 가격 상한"
            />
            <div className={s.rangeFoot}><span>최소</span><span>5,000만원</span><span>제한 없음</span></div>
          </div>
        </>
      )}
      {kind === 'area' && <OptionChips options={AREA_OPTIONS} value={filter.area} onToggle={toggle('area')} />}
      {kind === 'floor' && <OptionChips options={FLOOR_OPTIONS} value={filter.floor} onToggle={toggle('floor')} />}
      {kind === 'use' && <OptionChips options={USE_OPTIONS} value={filter.use} onToggle={toggle('use')} />}
    </div>
  );
}

// 서치바 + 칩 + 칩 아래 패널 (지도·리스트 공통)
export function FilterBar({ query, setQuery, filter, setFilter, open, setOpen }) {
  const [focus, setFocus] = useState(false);
  const counts = filterCounts(filter);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(null); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open, setOpen]);
  return (
    <div className={s.bar} ref={ref}>
      <label className={`${s.search} ${focus || query ? s.searchOn : ''}`}>
        <Search size={18} />
        <input value={query} onChange={e => setQuery(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder="동네 입력 (예: 황지동)" />
      </label>
      <div className={s.chips}>
        {CHIPS.map(c => {
          const n = counts[c.key];
          const on = open === c.key || n > 0;
          return (
            <button key={c.key} className={`${s.chip} ${on ? s.chipOn : ''} ${open === c.key ? s.chipOpen : ''}`} onClick={() => setOpen(open === c.key ? null : c.key)} aria-expanded={open === c.key}>
              {c.label}
              {n > 0 && <span className={s.count}>{n}</span>}
              <ChevronDown size={14} className={s.chev} />
            </button>
          );
        })}
      </div>
      {open && <Panel kind={open} filter={filter} setFilter={setFilter} />}
    </div>
  );
}

export { EMPTY_FILTER };

// Map_Property Card (지도 바텀시트)
export function MapCard({ l, from = 'map' }) {
  return (
    <Link href={`/listing/${l.id}?from=${from}`} className={s.mapCard}>
      <img className={s.mapThumb} src={imgOf(l, true)} alt="" />
      <div className={s.mapInfo}>
        <div className={s.mapTop}>
          <span className={s.use}>{l.sub}</span>
          {l.mine ? <span className={s.walk}>내 공간</span> : <span className={s.walk}>도보 {l.walk}분</span>}
        </div>
        <h3 className={s.mapPrice}>{priceText(l)}</h3>
        <p className={s.meta}>{metaText(l)}</p>
      </div>
      {/* 지도에서도 바로 찜할 수 있게 (팀 피드백) */}
      <LikeButton id={l.id} className={`${s.like} ${s.mapLike}`} />
    </Link>
  );
}

// List_Property Card (리스트·찜)
export function ListCard({ l, from = 'list', compact = false }) {
  return (
    <Link href={`/listing/${l.id}?from=${from}`} className={`${s.listCard} ${compact ? s.compact : ''}`}>
      <div className={s.listThumb}>
        <img src={imgOf(l, true)} alt="" />
        {!compact && !l.mine && <span className={s.walkDark}>도보 {l.walk}분</span>}
      </div>
      <div className={s.listInfo}>
        {compact ? <span className={s.use}>{l.mine ? '내 공간 · ' : ''}{l.sub}</span> : <span className={`${s.usePill} ${l.mine ? s.minePill : ''}`}>{l.mine ? '내 공간 · ' : ''}{l.sub}</span>}
        <h3 className={s.listPrice}>{priceText(l)}</h3>
        <p className={s.meta}>{metaText(l)}</p>
        {!compact && <p className={s.zone}><MapPin size={12} />{l.zone}</p>}
      </div>
      <LikeButton id={l.id} className={s.like} />
    </Link>
  );
}
