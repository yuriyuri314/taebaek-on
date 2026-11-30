'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { DONGS, LISTINGS, MARKET, priceText } from '@/lib/data';
import { callAI, local, myListings, session } from '@/lib/client';
import { TabBar, AiFab } from '@/components/ui';
import PhotoSlots, { photosToPayload } from '@/components/PhotoSlots';

const SLOT_LABELS = ['외관', '내부', '입구'];
const PURPOSES = ['공방', '전시', '체험공간'];
const INDUSTRIES = ['카페', '공방', '체험공간', '음식점', '숙박', '커뮤니티 공간', '아직 모르겠어요'];
const BUDGETS = ['1,000만원 미만', '1,000만원 ~ 3,000만원', '3,000만원 ~ 5,000만원', '5,000만원 ~ 1억원', '1억원 이상'];
const SPACES = ['빈집', '상가', '창고', '상관없음'];
const AREAS = ['상관없음', '20㎡ 이상', '33㎡ 이상', '50㎡ 이상', '100㎡ 이상'];
const STAFF = ['1인', '2~3인', '직원 고용'];
const RESOURCES = ['특산물', '관광지', '탄광 문화', '축제'];

function toggle(list, v) {
  return list.includes(v) ? list.filter(x => x !== v) : [...list, v];
}

// ---------------- 사진으로 시작 (신규 기능: AI 공간 살펴보기) ----------------
function PhotoMode({ listingId, fromRegister }) {
  const router = useRouter();
  const [photos, setPhotos] = useState({ 외관: null, 내부: null, 입구: null });
  const [purpose, setPurpose] = useState('체험공간');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const listing = listingId ? [...myListings(), ...LISTINGS].find(l => l.id === listingId) : null;

  useEffect(() => {
    if (fromRegister) {
      const reg = session.get('regPhotos', null);
      if (reg) setPhotos(p => ({ 외관: reg['외관'] || p.외관, 내부: reg['내부'] || p.내부, 입구: reg['간판/입구'] || p.입구 }));
    }
  }, [fromRegister]);

  const count = Object.values(photos).filter(Boolean).length;

  async function analyze() {
    if (!count || loading) return;
    setLoading(true); setErr('');
    try {
      const listingText = listing ? `${listing.dong} ${listing.type} ${listing.floor}층, 등록 면적 ${listing.area}㎡, ${priceText(listing)}, ${(listing.tags || []).join(', ')}` : '';
      const r = await callAI({ task: 'space', purpose, listing: listingText, images: photosToPayload(photos) });
      const payload = { result: r.result, demo: r.demo, purpose, listingId: listing?.id || null, at: Date.now() };
      const thumbs = Object.entries(photos).filter(([, p]) => p).map(([label, p]) => ({ label, dataUrl: p.dataUrl }));
      if (!session.set('spaceResult', { ...payload, photos: thumbs })) session.set('spaceResult', { ...payload, photos: [] });
      router.push('/ai/space-result');
    } catch (e) {
      setErr(e.message);
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <h1 className="h1">빈 공간의 가능성을 찾아보세요</h1>
      <p className="sub">공간 사진을 올리면 AI가 활용 가능성과 직접 확인할 점을 함께 살펴봐요</p>

      {listing && (
        <div className="note" style={{ marginTop: 14 }}>
          📌 <b>{listing.dong} {listing.type} · {priceText(listing)}</b> 매물의 등록 정보도 함께 참고해요. 현장 사진이나 매물 사진을 올려 주세요.
        </div>
      )}
      {fromRegister && <div className="note" style={{ marginTop: 14 }}>📌 방금 등록한 공간의 사진을 불러왔어요.</div>}

      <div className="label">공간 사진 업로드 <span className="small" style={{ fontWeight: 400 }}>({count}/3 · 1장 이상)</span></div>
      <PhotoSlots labels={SLOT_LABELS} photos={photos} onChange={setPhotos} />

      <div className="label">희망 활용 방식</div>
      <div className="chips">
        {PURPOSES.map(p => <button key={p} className={`chip ${purpose === p ? 'on' : ''}`} onClick={() => setPurpose(p)}>{p}</button>)}
      </div>

      <div className="label">AI가 알려드릴 내용</div>
      <div className="card" style={{ padding: '4px 16px' }}>
        {[
          ['공간의 특징', '사진에서 보이는 단서 (창, 입구, 동선 등)'],
          ['활용 아이디어', '서로 다른 콘셉트 3가지'],
          ['직접 확인할 사항', '추가로 찍을 사진, 중개사에게 물어볼 질문'],
        ].map(([t, d], i) => (
          <div key={t} className="obs">
            <span className="badge" style={{ width: 22, height: 22, padding: 0, justifyContent: 'center' }}>{i + 1}</span>
            <div><b>{t}</b><div className="small">{d}</div></div>
          </div>
        ))}
      </div>
      <p className="small" style={{ marginTop: 10 }}>※ 사진만으로 면적·가격·허가·안전 상태는 판단하지 않아요. 모르는 것은 '확인 필요'로 알려드려요.</p>

      {err && <p className="error" style={{ marginTop: 14 }}>{err}</p>}
      <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={analyze} disabled={!count || loading}>
        {loading ? <><span className="spinner" /> AI가 공간을 살펴보는 중…</> : 'AI 공간 살펴보기'}
      </button>
      <p className="small" style={{ marginTop: 10, textAlign: 'center' }}>사진에 사람 얼굴·차량 번호가 나오지 않게 찍어 주세요</p>
    </div>
  );
}

// ---------------- 조건으로 시작 (기존 08 창업 설계) ----------------
function ConditionMode({ concept }) {
  const router = useRouter();
  const [industries, setIndustries] = useState(['카페', '체험공간']);
  const [budget, setBudget] = useState('');
  const [dong, setDong] = useState('');
  const [spaces, setSpaces] = useState(['상가']);
  const [area, setArea] = useState('상관없음');
  const [staff, setStaff] = useState('1인');
  const [experience, setExperience] = useState('');
  const [resources, setResources] = useState(['관광지']);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function submit() {
    setLoading(true); setErr('');
    const conditions = { industries, budget, dong, spaceTypes: spaces, minArea: area, staff, experience, resources, concept };
    try {
      const r = await callAI({ task: 'plan', conditions });
      session.set('planResult', { result: r.result, demo: r.demo, conditions, at: Date.now() });
      router.push('/ai/report');
    } catch (e) {
      setErr(e.message);
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <h1 className="h1">내 창업 조건을 알려주세요</h1>
      <p className="sub">입력한 조건으로 AI가 비교해 볼 창업 아이디어 3가지를 만들어요</p>
      {concept && <div className="note" style={{ marginTop: 14 }}>📷 사진 분석에서 고른 콘셉트: <b>{concept}</b></div>}

      <div className="label">희망 업종 <span className="small" style={{ fontWeight: 400 }}>(복수 선택)</span></div>
      <div className="chips">{INDUSTRIES.map(i => <button key={i} className={`chip ${industries.includes(i) ? 'on' : ''}`} onClick={() => setIndustries(toggle(industries, i))}>{i}</button>)}</div>

      <div className="label">창업 예산</div>
      <select className="select" value={budget} onChange={e => setBudget(e.target.value)}>
        <option value="">예산 범위를 선택하세요</option>
        {BUDGETS.map(b => <option key={b}>{b}</option>)}
      </select>

      <div className="label">희망 지역</div>
      <select className="select" value={dong} onChange={e => setDong(e.target.value)}>
        <option value="">태백시 전체</option>
        {DONGS.map(d => <option key={d}>{d}</option>)}
      </select>

      <div className="label">희망 공간</div>
      <div className="chips">{SPACES.map(s => <button key={s} className={`chip ${spaces.includes(s) ? 'on' : ''}`} onClick={() => setSpaces(toggle(spaces, s))}>{s}</button>)}</div>
      <select className="select" style={{ marginTop: 10 }} value={area} onChange={e => setArea(e.target.value)}>
        {AREAS.map(a => <option key={a}>{a === '상관없음' ? '희망 면적 상관없음' : `희망 면적 ${a}`}</option>)}
      </select>

      <div className="label">운영 형태</div>
      <div className="chips">{STAFF.map(s => <button key={s} className={`chip ${staff === s ? 'on' : ''}`} onClick={() => setStaff(s)}>{s}</button>)}</div>

      <div className="label">관련 경력 · 보유 역량</div>
      <textarea className="textarea" value={experience} onChange={e => setExperience(e.target.value)} placeholder="예) 바리스타 자격증, 공예 경험 2년" maxLength={300} />

      <div className="label">연계하고 싶은 지역 자원 <span className="small" style={{ fontWeight: 400 }}>(선택)</span></div>
      <div className="chips">{RESOURCES.map(r => <button key={r} className={`chip ${resources.includes(r) ? 'on' : ''}`} onClick={() => setResources(toggle(resources, r))}>{r}</button>)}</div>

      {err && <p className="error" style={{ marginTop: 14 }}>{err}</p>}
      <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={submit} disabled={loading || !industries.length}>
        {loading ? <><span className="spinner" /> 창업 설계를 만드는 중…</> : 'AI 창업 리포트 받기'}
      </button>
    </div>
  );
}

// ---------------- 상권 분석 (기존 10) ----------------
function MarketMode({ initialDong }) {
  const router = useRouter();
  const [dong, setDong] = useState(initialDong || '');
  const [radius, setRadius] = useState('500m');
  const [recent, setRecent] = useState([]);
  useEffect(() => setRecent(local.get('recentDongs', ['황지동', '철암동'])), []);

  function go(d = dong) {
    const target = d.trim();
    if (!target) return;
    const next = [target, ...recent.filter(r => r !== target)].slice(0, 5);
    local.set('recentDongs', next);
    router.push(`/ai/market?dong=${encodeURIComponent(target)}&r=${radius}`);
  }

  return (
    <div className="page">
      <h1 className="h1">어느 동네 상권이 궁금하세요?</h1>
      <form className="searchbar" style={{ marginTop: 18, borderColor: 'var(--ink)' }} onSubmit={e => { e.preventDefault(); go(); }}>
        <span>⌕</span>
        <input value={dong} onChange={e => setDong(e.target.value)} placeholder="동네 입력 (예: 황지동, 장성동)" />
      </form>
      <div className="label">최근 검색</div>
      <div className="chips">
        {recent.map(r => (
          <span key={r} className="chip">
            <button onClick={() => setDong(r)}>{r}</button>
            <button aria-label={`${r} 삭제`} onClick={() => { const n = recent.filter(x => x !== r); setRecent(n); local.set('recentDongs', n); }}>✕</button>
          </span>
        ))}
      </div>
      <div className="label">지도에서 선택</div>
      <div className="map" style={{ height: 240, borderRadius: 16, border: '1.5px dashed #bdbdbd' }}>
        {DONGS.map((d, i) => (
          <button key={d} onClick={() => setDong(d)} className="chip sm" style={{ position: 'absolute', left: `${[38, 70, 55, 82, 22, 52][i]}%`, top: `${[42, 72, 24, 50, 64, 86][i]}%`, transform: 'translate(-50%,-50%)', ...(dong === d ? { background: '#111', color: '#fff', borderColor: '#111' } : {}) }}>
            {d}{MARKET[d] ? '' : ' ·'}
          </button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <span className="small">반경 선택:</span>
        {['300m', '500m', '1km'].map(r => <button key={r} className={`chip sm ${radius === r ? 'on' : ''}`} onClick={() => setRadius(r)}>{r}</button>)}
      </div>
      <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => go()} disabled={!dong.trim()}>상권 분석 리포트 보기</button>
    </div>
  );
}

function AiInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const tab = sp.get('tab') === 'market' ? 'market' : 'plan';
  const concept = sp.get('concept') || '';
  const mode = sp.get('mode') === 'condition' || concept ? 'condition' : 'photo';

  const setParams = obj => {
    const p = new URLSearchParams(sp.toString());
    Object.entries(obj).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    router.replace(`/ai?${p.toString()}`, { scroll: false });
  };

  return (
    <main className="app with-tab">
      <div className="header-plain" style={{ paddingBottom: 12 }}>
        <span style={{ fontSize: 24, fontWeight: 800 }}>AI 창업/상권</span>
        <Link href="/my#reports" className="small">분석 기록</Link>
      </div>
      <div className="segtabs">
        <button className={tab === 'plan' ? 'on' : ''} onClick={() => setParams({ tab: null })}>창업 설계</button>
        <button className={tab === 'market' ? 'on' : ''} onClick={() => setParams({ tab: 'market' })}>상권 분석</button>
      </div>
      {tab === 'plan' && (
        <>
          <div style={{ padding: '16px 20px 0' }}>
            <div className="toggle">
              <button className={mode === 'photo' ? 'on' : ''} onClick={() => setParams({ mode: 'photo', concept: null })}>📷 사진으로 시작</button>
              <button className={mode === 'condition' ? 'on' : ''} onClick={() => setParams({ mode: 'condition' })}>📝 조건으로 시작</button>
            </div>
          </div>
          {mode === 'photo'
            ? <PhotoMode listingId={sp.get('listing')} fromRegister={sp.get('from') === 'register'} />
            : <ConditionMode concept={concept} />}
        </>
      )}
      {tab === 'market' && <MarketMode initialDong={sp.get('dong') || ''} />}
      <div style={{ height: 70 }} />
      <AiFab />
      <TabBar />
    </main>
  );
}

// 07 / 08 / 10 AI 창업·상권
export default function AiPage() {
  return <Suspense><AiInner /></Suspense>;
}
