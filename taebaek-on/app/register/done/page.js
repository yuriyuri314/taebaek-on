'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, Home, Building2 } from 'lucide-react';
import { floorLabel, marketRange, priceText, fmtMan, imgOf } from '@/lib/data';
import { findListing } from '@/lib/client';
import { Shell } from '@/components/shell';
import { aiStyles as a } from '@/components/ai';
import s from './done.module.css';

const MAP_W = 390, MAP_H = 730, BOX_W = 342, BOX_H = 232;

// 주변 시세와 비교 (같은 동·같은 거래유형 시연 매물 기준)
function compare(l) {
  const r = marketRange(l.dong, l.deal);
  if (!r) return null;
  const [key, val, fmt] = l.deal === '월세' ? ['rent', l.rent, ([x, y]) => `월 ${x}~${y}만`]
    : l.deal === '매매' ? ['price', l.price, ([x, y]) => `매매 ${fmtMan(x)}~${fmtMan(y)}`]
    : ['deposit', l.deposit, ([x, y]) => `보증금 ${x.toLocaleString()}~${y.toLocaleString()}만`];
  const range = r[key];
  if (!range) return null;
  const level = val < range[0] ? 'low' : val > range[1] ? 'high' : 'ok';
  return { text: fmt(range), level, label: { ok: '적정 범위', low: '시세보다 낮아요', high: '시세보다 높아요' }[level], local: r.local };
}

function DoneInner() {
  const id = useSearchParams().get('id');
  const [l, setL] = useState(undefined);
  useEffect(() => { setL(findListing(id)); }, [id]);

  if (l === undefined) return <Shell active="none"><div style={{ height: 400 }} /></Shell>;
  if (!l) return (
    <Shell active="none">
      <p className={s.missing}>등록한 공간을 찾을 수 없어요.<br /><Link href="/register">다시 등록하기 →</Link></p>
    </Shell>
  );

  // 지도 이미지에서 핀이 가운데 오도록 위치 조정
  const ox = Math.min(MAP_W - BOX_W, Math.max(0, l.pin[0] - BOX_W / 2));
  const oy = Math.min(MAP_H - BOX_H, Math.max(0, l.pin[1] - BOX_H / 2));
  const cmp = compare(l);

  return (
    <Shell active="none" className={s.page}>
      <div className={s.wrap}>
        <span className={s.check}><Check size={30} strokeWidth={2.6} /></span>
        <h1 className={s.title}>공간 등록 완료!</h1>
        <p className={s.sub}>AI가 등록한 공간의 위치를 지도에서 찾았어요</p>

        <div className={s.map}>
          <img src="/img/map.png" alt="등록한 공간 위치 지도 (시연용 이미지)" style={{ transform: `translate(${-ox}px, ${-oy}px)` }} />
          <span className={s.pin} style={{ left: l.pin[0] - ox, top: l.pin[1] - oy }}>
            <span className={s.pinDot} />내 공간
          </span>
          <span className={s.mapTag}>{l.dong} · 등록 위치</span>
        </div>

        <div className={s.card}>
          <div className={s.cardTop}>
            <img className={s.thumb} src={imgOf(l, true)} alt="대표 사진" />
            <div className={s.cardHead}>
              <h2>{priceText(l)}</h2>
              <p>{l.addr.replace('강원특별자치도 ', '')}</p>
            </div>
          </div>
          <dl className={s.dl}>
            <dt>공간 유형</dt>
            <dd>{l.use} <em>{l.ai && l.ai.use === l.use ? '(AI 분류)' : '(직접 선택)'}</em></dd>
            <dt>면적·층</dt>
            <dd>약 {l.area}㎡ · {floorLabel(l.floor)}</dd>
            <dt>주변 시세</dt>
            <dd>{cmp ? <>{cmp.text} · <b className={s[cmp.level]}>{cmp.label}</b></> : '비교할 매물이 아직 없어요'}</dd>
            {l.ai?.recommend?.length > 0 && <><dt>어울리는 업종</dt><dd>{l.ai.recommend.join(' · ')} <em>(AI 추천)</em></dd></>}
          </dl>
          {cmp && <p className={s.note}>{cmp.local ? `${l.dong}` : '태백'}의 같은 거래유형 시연 매물을 기준으로 비교했어요.</p>}
        </div>

        <div className={s.btns}>
          <Link href={`/listing/${l.id}?from=list`} className={a.btnM}><Building2 size={18} />내 매물 보기</Link>
          <Link href="/home" className={s.btnLine}><Home size={18} />홈으로</Link>
        </div>
      </div>
    </Shell>
  );
}

// 빈 공간 등록 완료 — 와이어프레임 '공간 등록 완료!' 화면을 현재 디자인으로 구성
export default function RegisterDone() {
  return <Suspense><DoneInner /></Suspense>;
}
