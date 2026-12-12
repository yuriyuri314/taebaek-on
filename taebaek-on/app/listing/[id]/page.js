'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { X, MapPin, Snowflake, CookingPot, Bath, Car, PanelTop, Store, TrainFront, ShieldCheck, Landmark, ChartColumn, ChevronRight, Building2, User, Phone, MessageSquare, Sparkles, Trash2, CalendarCheck } from 'lucide-react';
import { getListing, priceText, metaText, pyeong, floorLabel, imgOf } from '@/lib/data';
import { agentOf } from '@/lib/content';
import { addRecent, addContact, findListing, removeMyListing } from '@/lib/client';
import { Shell, useBack, useToast } from '@/components/shell';
import s from './detail.module.css';

const OPTIONS = [
  { name: '냉난방', Icon: Snowflake },
  { name: '주방', Icon: CookingPot },
  { name: '화장실', Icon: Bath },
  { name: '주차', Icon: Car },
  { name: '간판', Icon: PanelTop },
];

// 누르면 확인창을 먼저 띄우고, '연결하기'를 눌러야 폰의 전화앱(tel:)·문자앱(sms:)으로 이동. 문자에는 매물 정보를 미리 적어 둠
function contactHref(kind, phone, l, owner) {
  const num = (phone || '').replace(/[^0-9+]/g, '');
  if (!num) return '';
  // 실제 사무소에 가는 문자라 시연용 매물번호는 넣지 않고 일반 문의로 보냄
  const body = encodeURIComponent(`[태백 on] 태백 ${l.dong} 쪽 창업 공간(${l.use}) ${owner ? '건물주 연결 가능 여부 ' : ''}문의드립니다.`);
  return kind === 'tel' ? `tel:${num}` : `sms:${num}?&body=${body}`;
}

function ContactBtn({ kind, phone, l, owner, className, onMissing, onAsk, children }) {
  const href = contactHref(kind, phone, l, owner);
  return <button className={className} onClick={() => (href ? onAsk({ kind, href, phone }) : onMissing())}>{children}</button>;
}

function ContactConfirm({ ask, agent, l, onClose }) {
  useEffect(() => {
    if (!ask) return;
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ask, onClose]);
  if (!ask) return null;
  const what = ask.kind === 'tel' ? '전화' : '문자';
  return (
    <div className={s.dim} onClick={onClose} role="presentation">
      <div className={s.dialog} role="dialog" aria-modal="true" aria-labelledby="cc-title" onClick={(e) => e.stopPropagation()}>
        <h3 id="cc-title">{agent.name}에 {what}할까요?</h3>
        <p>이 매물은 발표 시연용 가상 매물이에요.<br />연결하면 실제 지역 부동산({ask.phone})으로 {what}가 가요.</p>
        <div className={s.dialogBtns}>
          <button className={s.btnLine} onClick={onClose} autoFocus>취소</button>
          <a className={s.btnDark} href={ask.href} onClick={() => { addContact({ kind: ask.kind, listingId: l.id, title: `${l.dong} ${l.sub}`, price: priceText(l), agent: agent.name, at: Date.now() }); onClose(); }}>{what} 연결하기</a>
        </div>
      </div>
    </div>
  );
}

function DetailInner() {
  const { id } = useParams();
  const from = useSearchParams().get('from') === 'map' ? '/map' : '/list';
  const back = useBack(from);
  const [toast, show] = useToast();
  const router = useRouter();
  // 시연 매물은 바로, 내가 등록한 공간은 이 기기 저장소에서 찾음
  const [l, setL] = useState(() => getListing(id) || undefined);
  useEffect(() => { if (!l) setL(findListing(id) || null); }, [id, l]);
  useEffect(() => { if (l) addRecent(l.id); }, [l]);
  const [confirmDel, setConfirmDel] = useState(false);
  const [ask, setAsk] = useState(null);

  if (l === undefined) return <Shell active={from}><div style={{ height: 300 }} /></Shell>;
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
  const demo = msg => show(`연결할 번호가 아직 등록되지 않아 ${msg}를 걸 수 없어요`);

  return (
    <Shell active={from} className="gray">
      <div className={s.stack}>
        <div className={s.hero}>
          <img src={imgOf(l)} alt="" />
          <button className={s.close} onClick={back} aria-label="상세페이지 닫기"><X size={20} /></button>
        </div>

        <section className={s.sec}>
          <div className={s.topRow}>
            <span className={s.usePill}>{l.mine ? `내 공간 · ${l.use}` : l.use}</span>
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
            <img src="/img/map-small.jpg" alt="매물 위치 지도 (시연용 이미지)" />
            <span className={s.mapPin}><MapPin size={20} fill="#fff" strokeWidth={1.5} /></span>
          </div>
          <p className={s.mapAddr}>{l.addr}{l.mine ? '' : ' · 상세 위치는 문의 시 안내'}</p>
        </section>

        <section className={s.sec} style={{ paddingTop: 16, paddingBottom: 16 }}>
          <h2 className={s.h2}>{l.mine ? '주변 상권' : '생활시설'}</h2>
          {!l.mine && <ul className={s.fac}>
            {facilities.map(({ name, Icon, min }) => (
              <li key={name}><Icon size={20} strokeWidth={1.6} /><span>{name}</span><em>도보 {min}분</em></li>
            ))}
          </ul>}
          <Link href={`/ai?tab=market&dong=${encodeURIComponent(l.dong)}`} className={s.aiBtn}>
            <span className={s.aiIcon}><ChartColumn size={20} /></span>
            <span className={s.aiText}><b>이 동네 상권, AI로 분석해 볼까요?</b><small>유동인구·교통량·주변 업종 리포트</small></span>
            <ChevronRight size={20} />
          </Link>
        </section>

        {l.mine ? (
          <>
        <section className={s.sec} style={{ paddingTop: 16, paddingBottom: 24, gap: 16 }}>
          <h2 className={s.h2}>AI 공간 분석</h2>
          <div className={s.agent}>
            <span className={s.avatar}><Sparkles size={24} strokeWidth={1.6} /></span>
            <div><h3>{l.ai?.summary || '등록한 사진과 정보를 바탕으로 정리했어요.'}</h3><p>{l.ai?.recommend?.length ? `어울리는 업종: ${l.ai.recommend.join(', ')}` : '어울리는 업종은 사진을 올리면 분석해 드려요'}<br />{l.createdAt ? `${new Date(l.createdAt).toLocaleDateString('ko-KR')} 등록 · 이 기기에만 저장돼요` : '이 기기에만 저장돼요'}</p></div>
          </div>
          <div className={s.btns}>
            <button className={s.btnLine} onClick={() => (confirmDel ? (removeMyListing(l.id), router.replace('/my/likes?tab=mine')) : setConfirmDel(true))}><Trash2 size={16} />{confirmDel ? '한 번 더 누르면 삭제' : '등록 삭제'}</button>
            <Link className={s.btnDark} href="/register"><Building2 size={16} />공간 더 등록하기</Link>
          </div>
        </section>
          </>
        ) : (
          <>
        <section className={s.sec} style={{ paddingTop: 16, paddingBottom: 16, gap: 16 }}>
          <h2 className={s.h2}>부동산 정보</h2>
          <div className={s.agent}>
            <span className={s.avatar}><Building2 size={24} strokeWidth={1.6} /></span>
            <div><h3>{agentOf(l.id).name}</h3><p>강원특별자치도 태백시 · {agentOf(l.id).phone}<br />태백 지역 부동산 문의처</p></div>
          </div>
          <div className={s.btns}>
            <ContactBtn kind="tel" phone={agentOf(l.id).phone} l={l} className={s.btnLine} onAsk={setAsk} onMissing={() => demo('전화')}><Phone size={16} />부동산 전화</ContactBtn>
            <ContactBtn kind="sms" phone={agentOf(l.id).phone} l={l} className={s.btnDark} onAsk={setAsk} onMissing={() => demo('문자')}><MessageSquare size={16} />부동산 문자</ContactBtn>
          </div>
          <Link href={`/listing/${l.id}/visit`} className={s.visitBtn}><CalendarCheck size={17} />상담·방문 신청하기</Link>
        </section>

        <section className={s.sec} style={{ paddingTop: 16, paddingBottom: 24, gap: 16 }}>
          <h2 className={s.h2}>판매자 정보</h2>
          <div className={s.agent}>
            <span className={s.avatar}><User size={24} strokeWidth={1.6} /></span>
            <div><h3>{l.dong} 건물주</h3><p>본인 인증 완료 · 연락 가능 시간 09:00~19:00<br />건물주 연락은 지역 부동산을 통해 문의할 수 있어요</p></div>
          </div>
          <div className={s.btns}>
            <ContactBtn kind="tel" phone={agentOf(l.id).phone} l={l} owner className={s.btnLine} onAsk={setAsk} onMissing={() => demo('전화')}><Phone size={16} />건물주 전화</ContactBtn>
            <ContactBtn kind="sms" phone={agentOf(l.id).phone} l={l} owner className={s.btnDark} onAsk={setAsk} onMissing={() => demo('문자')}><MessageSquare size={16} />건물주 문자</ContactBtn>
          </div>
        </section>
          </>
        )}
      </div>
      {toast}
      <ContactConfirm ask={ask} agent={agentOf(l.id)} l={l} onClose={() => setAsk(null)} />
    </Shell>
  );
}

// Figma: 매물 상세페이지 (363:1436) — 지도에서 열면 '지도', 리스트에서 열면 '리스트' 탭 선택
export default function ListingDetail() {
  return <Suspense><DetailInner /></Suspense>;
}
