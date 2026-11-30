'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LISTINGS, priceText } from '@/lib/data';
import { addRecent, callAI, myListings } from '@/lib/client';
import { TopBar, Photo, DemoTag, useToast, useMounted } from '@/components/ui';
import { FavButton } from '@/components/ListingItem';

const PURPOSES = ['공방', '전시', '체험공간'];

function listingSummary(l) {
  return `${l.dong} ${l.type}, ${l.floor}층/전체 ${l.totalFloors}층, 등록 면적 ${l.area}㎡, ${priceText(l)}, 구조: ${l.structure}, 옵션: ${(l.options || []).join(', ') || '없음'}, 특징: ${(l.tags || []).join(', ')}`;
}

// 06 매물 상세
export default function ListingDetail() {
  const { id } = useParams();
  const mounted = useMounted();
  const [toast, show] = useToast();
  const [purpose, setPurpose] = useState('공방');
  const [qa, setQa] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [draft, setDraft] = useState('');
  const [photoIdx, setPhotoIdx] = useState(0);

  const l = mounted ? [...myListings(), ...LISTINGS].find(x => x.id === id) : null;
  useEffect(() => { if (l) addRecent(l.id); }, [l?.id]);

  if (!mounted) return <main className="app" />;
  if (!l) return (
    <main className="app"><TopBar title="매물 상세" />
      <div className="page"><p>매물을 찾을 수 없어요.</p><Link href="/list" className="btn btn-outline">리스트로</Link></div>
    </main>
  );

  const photos = l.photos?.length ? l.photos : [null];

  async function makeQuestions() {
    setLoading(true); setErr('');
    try {
      const r = await callAI({ task: 'questions', purpose, listing: listingSummary(l) });
      setQa({ ...r.result, demo: r.demo });
      setDraft(r.result.message_draft || '');
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); show('복사했어요'); } catch { show('복사하지 못했어요'); }
  }

  return (
    <main className="app with-cta">
      <TopBar title="매물 상세" right={<><FavButton id={l.id} /><button className="iconbtn" aria-label="공유" onClick={() => copy(window.location.href)}>↗</button></>} />
      <div style={{ position: 'relative' }}>
        <Photo tone={l.tone} src={photos[photoIdx]} label="매물 이미지" style={{ height: 260, borderRadius: 0, border: 'none' }} />
        {photos.length > 1 && (
          <button onClick={() => setPhotoIdx((photoIdx + 1) % photos.length)} className="badge" style={{ position: 'absolute', right: 14, bottom: 14 }}>{photoIdx + 1} / {photos.length} ›</button>
        )}
      </div>

      <div className="page">
        <div className="small">{l.type} · 매물번호 {l.id} {l.mine ? <span className="badge outline">내 등록 매물</span> : <DemoTag />}</div>
        <div style={{ fontSize: 28, fontWeight: 800, margin: '8px 0' }}>{priceText(l)}</div>
        <div className="small" style={{ color: 'var(--ink-2)', fontSize: 14 }}>
          {l.manage !== undefined ? `관리비 ${l.manage}만원 · ` : ''}{l.area}㎡ · {l.floor}층 / {l.totalFloors}층
        </div>
        <div style={{ marginTop: 6 }}>태백시 {l.dong} {l.address || '(시연용 주소)'}</div>
      </div>
      <div className="divider" />

      <section className="page">
        <h2 className="h2" style={{ marginBottom: 16 }}>매물 정보</h2>
        <dl className="kv">
          <dt>거래유형</dt><dd>{l.deal}</dd>
          <dt>구조</dt><dd>{l.structure || '확인 필요'}</dd>
          <dt>면적</dt><dd>{l.area}㎡ <span className="small">(등록자 입력값)</span></dd>
          <dt>층수</dt><dd>{l.floor}층 / 전체 {l.totalFloors}층</dd>
          <dt>입주가능일</dt><dd>{l.available || '협의'}</dd>
          <dt>권리금</dt><dd>{l.premium || '확인 필요'}</dd>
        </dl>
      </section>
      <div className="divider" />

      <section className="page">
        <h2 className="h2" style={{ marginBottom: 16 }}>옵션 정보</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', textAlign: 'center', fontSize: 13 }}>
          {['에어컨', '주방', '화장실', '주차', '간판'].map(o => {
            const has = (l.options || []).includes(o);
            return (
              <div key={o} style={{ opacity: has ? 1 : 0.35 }}>
                <div className="ph" style={{ width: 48, height: 48, margin: '0 auto 6px', borderStyle: has ? 'solid' : 'dashed' }}>{has ? '✓' : ''}</div>
                {o}
              </div>
            );
          })}
        </div>
      </section>
      <div className="divider" />

      <section className="page">
        <h2 className="h2" style={{ marginBottom: 16 }}>위치</h2>
        <div className="map" style={{ height: 180, borderRadius: 14 }}>
          <span className="pin" style={{ left: '50%', top: '50%' }}>{l.dong}</span>
        </div>
        <h2 className="h2" style={{ margin: '28px 0 8px' }}>생활시설 <span className="small">(시연용)</span></h2>
        <ul className="list-plain">
          {Object.entries(l.walk || {}).map(([k, v]) => <li key={k} className="between"><span>{k}</span><span className="muted">도보 {v}분</span></li>)}
        </ul>

        {/* 신규: AI 공간 살펴보기 진입 */}
        <Link href={`/ai?mode=photo&listing=${l.id}`} className="card gray row" style={{ marginTop: 18, gap: 14 }}>
          <span className="ph" style={{ width: 56, height: 56, flex: 'none' }}>AI</span>
          <span className="grow">
            <b>이 공간, AI로 살펴볼까요?</b><br />
            <span className="small">사진으로 활용 아이디어·확인할 점 보기 →</span>
          </span>
        </Link>
        <Link href={`/ai?tab=market&dong=${encodeURIComponent(l.dong)}`} className="card gray row" style={{ marginTop: 10, gap: 14 }}>
          <span className="ph" style={{ width: 56, height: 56, flex: 'none' }}>AI</span>
          <span className="grow">
            <b>이 동네 상권, AI로 분석해 볼까요?</b><br />
            <span className="small">유동인구·교통량·거래량 리포트 →</span>
          </span>
        </Link>
      </section>
      <div className="divider" />

      {/* 신규: 공간 탐정 — 문의 전에 물어볼 질문 */}
      <section className="page">
        <div className="between">
          <h2 className="h2">🔍 문의 전에 물어볼 질문</h2>
          <span className="badge soft">AI 공간 탐정</span>
        </div>
        <p className="sub">어떤 용도로 쓰고 싶은지 고르면, 중개사에게 꼭 물어볼 질문을 만들어 드려요.</p>
        <div className="chips" style={{ marginTop: 12 }}>
          {PURPOSES.map(p => <button key={p} className={`chip ${purpose === p ? 'on' : ''}`} onClick={() => setPurpose(p)}>{p}</button>)}
        </div>
        <button className="btn btn-outline" style={{ marginTop: 12 }} onClick={makeQuestions} disabled={loading}>
          {loading ? <span className="spinner dark" /> : qa ? '질문 다시 만들기' : '질문 만들기'}
        </button>
        {err && <p className="error" style={{ marginTop: 10 }}>{err}</p>}
        {qa && (
          <div style={{ marginTop: 14 }}>
            {qa.demo && <p className="demo-banner">API 키가 설정되지 않아 시연용 예시 결과를 보여드려요.</p>}
            <ul className="list-plain">
              {qa.questions.map((q, i) => <li key={i}>Q{i + 1}. {q}</li>)}
            </ul>
            <label className="label" style={{ marginTop: 12 }}>문자 문의 초안 <span className="small">(직접 고쳐서 보내세요)</span></label>
            <textarea className="textarea" style={{ height: 140 }} value={draft} onChange={e => setDraft(e.target.value)} />
            <button className="btn btn-outline btn-sm" style={{ marginTop: 8 }} onClick={() => copy(draft)}>초안 복사</button>
            <p className="note" style={{ marginTop: 10 }}>AI가 만든 질문이에요. 허가·계약 조건은 중개사·관할 기관에 직접 확인하세요.</p>
          </div>
        )}
      </section>
      <div className="divider" />

      <section className="page">
        <h2 className="h2" style={{ marginBottom: 14 }}>부동산 정보</h2>
        <div className="row" style={{ gap: 14 }}>
          <span className="ph" style={{ width: 56, height: 56, borderRadius: '50%' }}>로고</span>
          <div>
            <b>{l.mine ? '직접 등록 (등록자)' : '시연용 공인중개사사무소'}</b>
            <div className="small">대표 [이름] · 등록번호 [000-00-00000]</div>
          </div>
        </div>
      </section>

      <div className="fixed-cta">
        <FavButton id={l.id} />
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => show('시연용 매물이라 전화 연결은 되지 않아요')}>전화 문의</button>
        <button className="btn btn-primary" style={{ flex: 1.4 }} onClick={() => { if (draft) copy(draft); else show('위에서 문의 질문을 먼저 만들어 보세요'); }}>문자 문의</button>
      </div>
      {toast}
    </main>
  );
}
