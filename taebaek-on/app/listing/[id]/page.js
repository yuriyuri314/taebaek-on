'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { X, MapPin, Snowflake, CookingPot, Bath, Car, PanelTop, Store, TrainFront, ShieldCheck, Landmark, ChartColumn, ChevronRight, Building2, User, Phone, MessageSquare } from 'lucide-react';
import { getListing, priceText, metaText, pyeong, floorLabel } from '@/lib/data';
import { addRecent } from '@/lib/client';
import { Shell, useBack, useToast } from '@/components/shell';
import s from './detail.module.css';

const OPTIONS = [
  { name: '냉난방', Icon: Snowflake },
  { name: '주방', Icon: CookingPot },
  { name: '화장실', Icon: Bath },
  { name: '주차', Icon: Car },
  { name: '간판', Icon: PanelTop },
];

function DetailInner() {
  const { id } = useParams();
  const from = useSearchParams().get('from') === 'map' ? '/map' : '/list';
  const back = useBack(from);
  const [toast, show] = useToast();
  const l = getListing(id);
  useEffect(() => { if (l) addRecent(l.id); }, [l]);

  if (!l) return (
    <Shell active={from}><p style={{ padding: 40, textAlign: 'center' }}>매물을 찾을 수 없어요. <Link href="/list" style={{ color: 'var(--p600)' }}>리스트로</Link></p></Shell>
  );

  const walkBase = l.walk;
  const facilities = [
    { name: '편의점', Icon: Store, min: Math.max(1, walkBase - 4) },
    { name: '태백역·버스터미널', Icon: TrainFront, min: walkBase },
    { name: '황지지구대', Icon: ShieldCheck, min: Math.max(2, walkBase - 1) },
    { name: '황지연못', Icon: Landmark, min: walkBase + 2 },
  ];
  const demo = msg => show(`시연용 매물이라 ${msg}는 연결되지 않아요`);

  return (
    <Shell active={from} className="gray">
      <div className={s.stack}>
        <div className={s.hero}>
          <img src={`/img/${l.img}.png`} alt="" />
          <button className={s.close} onClick={back} aria-label="상세페이지 닫기"><X size={20} /></button>
        </div>

        <section className={s.sec}>
          <div className={s.topRow}>
            <span className={s.usePill}>{l.use}</span>
            <span className={s.no}>매물번호 {l.id}</span>
          </div>
          <h1 className={s.price}>{priceText(l)}</h1>
          <p className={s.sub}>{l.dong} · {floorLabel(l.floor)} · 전용 {l.area}㎡</p>
          <p className={s.addr}><MapPin size={16} />{l.addr}</p>
        </section>

        <section className={s.sec}>
          <h2 className={s.h2}>매물 정보</h2>
          <dl className={s.dl}>
            <dt>거래유형</dt><dd>{l.deal === '월세' ? priceText(l) : `${l.deal} · ${priceText(l)}`}</dd>
            <dt>건물용도</dt><dd>{l.use}</dd>
            <dt>면적</dt><dd>전용 {l.area}㎡ (약 {pyeong(l.area)}평)</dd>
            <dt>층수</dt><dd>{floorLabel(l.floor)} / 전체 {l.totalFloors}층</dd>
            <dt>입주가능일</dt><dd>{l.available}</dd>
            <dt>관리비</dt><dd>{l.manage ? `월 ${l.manage}만원` : '없음'}</dd>
          </dl>
        </section>

        <section className={s.sec}>
          <h2 className={s.h2}>옵션 정보</h2>
          <div className={s.opts}>
            {OPTIONS.map(({ name, Icon }) => {
              const has = l.options.includes(name);
              return (
                <div key={name} className={`${s.opt} ${has ? '' : s.optOff}`}>
                  <span className={s.optIcon}><Icon size={22} strokeWidth={1.6} /></span>
                  {name}
                </div>
              );
            })}
          </div>
        </section>

        <section className={s.sec} style={{ paddingTop: 16, paddingBottom: 16 }}>
          <h2 className={s.h2}>위치</h2>
          <div className={s.map}>
            <img src="/img/map-small.png" alt="매물 위치 지도 (시연용 이미지)" />
            <span className={s.mapPin}><MapPin size={20} fill="#fff" strokeWidth={1.5} /></span>
          </div>
          <p className={s.mapAddr}>{l.addr} · 상세 위치는 문의 시 안내</p>
        </section>

        <section className={s.sec} style={{ paddingTop: 16, paddingBottom: 16 }}>
          <h2 className={s.h2}>생활시설</h2>
          <ul className={s.fac}>
            {facilities.map(({ name, Icon, min }) => (
              <li key={name}><Icon size={20} strokeWidth={1.6} /><span>{name}</span><em>도보 {min}분</em></li>
            ))}
          </ul>
          <Link href={`/ai?tab=market&dong=${encodeURIComponent(l.dong)}`} className={s.aiBtn}>
            <span className={s.aiIcon}><ChartColumn size={20} /></span>
            <span className={s.aiText}><b>이 동네 상권, AI로 분석해 볼까요?</b><small>유동인구·교통량·주변 업종 리포트</small></span>
            <ChevronRight size={20} />
          </Link>
        </section>

        <section className={s.sec} style={{ paddingTop: 16, paddingBottom: 16, gap: 16 }}>
          <h2 className={s.h2}>부동산 정보</h2>
          <div className={s.agent}>
            <span className={s.avatar}><Building2 size={24} strokeWidth={1.6} /></span>
            <div><h3>탄탄대로 공인중개사사무소</h3><p>대표 김태백 · 등록번호 42190-2026-0012<br />태백시 황지로 102</p></div>
          </div>
          <div className={s.btns}>
            <button className={s.btnLine} onClick={() => demo('전화')}><Phone size={16} />부동산 전화</button>
            <button className={s.btnDark} onClick={() => demo('문자')}><MessageSquare size={16} />부동산 문자</button>
          </div>
        </section>

        <section className={s.sec} style={{ paddingTop: 16, paddingBottom: 24, gap: 16 }}>
          <h2 className={s.h2}>판매자 정보</h2>
          <div className={s.agent}>
            <span className={s.avatar}><User size={24} strokeWidth={1.6} /></span>
            <div><h3>{l.dong} 건물주</h3><p>본인 인증 완료 · 응답이 빨라요<br />연락 가능 시간 09:00~19:00</p></div>
          </div>
          <div className={s.btns}>
            <button className={s.btnLine} onClick={() => demo('전화')}><Phone size={16} />건물주 전화</button>
            <button className={s.btnDark} onClick={() => demo('문자')}><MessageSquare size={16} />건물주 문자</button>
          </div>
        </section>
      </div>
      {toast}
    </Shell>
  );
}

// Figma: 매물 상세페이지 (363:1436) — 지도에서 열면 '지도', 리스트에서 열면 '리스트' 탭 선택
export default function ListingDetail() {
  return <Suspense><DetailInner /></Suspense>;
}
