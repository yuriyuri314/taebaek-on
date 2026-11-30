'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DONGS, SPACE_TYPES, compareRange, fmtMan } from '@/lib/data';
import { callAI, local, myListings, session, thumbFromDataUrl } from '@/lib/client';
import { TopBar } from '@/components/ui';
import PhotoSlots, { photosToPayload } from '@/components/PhotoSlots';

const LABELS = ['외관', '내부', '간판/입구'];
const DEALS = ['월세', '전세', '매매', '무상 임대'];
const FLOORS = ['지하 1층', '1층', '2층', '3층', '4층', '5층 이상'];

// 14 빈 공간 등록하기
export default function Register() {
  const router = useRouter();
  const [photos, setPhotos] = useState({ 외관: null, 내부: null, '간판/입구': null });
  const [ai, setAi] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiErr, setAiErr] = useState('');
  const [type, setType] = useState('');
  const [area, setArea] = useState('');
  const [floor, setFloor] = useState('1층');
  const [dong, setDong] = useState('황지동');
  const [addr, setAddr] = useState('');
  const [deal, setDeal] = useState('월세');
  const [deposit, setDeposit] = useState('');
  const [rent, setRent] = useState('');
  const [price, setPrice] = useState('');
  const [intro, setIntro] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const count = Object.values(photos).filter(Boolean).length;
  const range = compareRange(dong, deal, myListings());

  async function runAI() {
    setAiLoading(true); setAiErr('');
    try {
      const r = await callAI({ task: 'register', images: photosToPayload(photos) });
      setAi({ ...r.result, demo: r.demo });
      setType(r.result.space_type);
      if (!intro && r.result.intro_draft) setIntro(r.result.intro_draft);
    } catch (e) { setAiErr(e.message); }
    setAiLoading(false);
  }

  async function submit() {
    setErr('');
    if (!count) return setErr('사진을 한 장 이상 올려 주세요.');
    if (!type) return setErr('공간 유형을 선택해 주세요.');
    if (!(Number(area) > 0)) return setErr('면적을 숫자로 입력해 주세요. (사진으로는 정확한 면적을 알 수 없어요)');
    if (deal === '월세' && !(Number(deposit) >= 0 && Number(rent) > 0)) return setErr('보증금과 월세를 입력해 주세요.');
    if (deal === '전세' && !(Number(deposit) > 0)) return setErr('전세 보증금을 입력해 주세요.');
    if (deal === '매매' && !(Number(price) > 0)) return setErr('매매가를 입력해 주세요.');
    setSaving(true);
    const thumbs = (await Promise.all(Object.values(photos).filter(Boolean).map(p => thumbFromDataUrl(p.dataUrl)))).filter(Boolean);
    const id = String(Date.now()).slice(-8);
    const floorNum = floor === '지하 1층' ? -1 : parseInt(floor, 10) || 1;
    const listing = {
      id, mine: true, type, floor: floorNum, totalFloors: Math.max(floorNum, 1), area: Number(area), deal,
      deposit: Number(deposit) || 0, rent: Number(rent) || 0, price: Number(price) || 0,
      dong, address: addr || '(상세주소 미입력)', tags: [intro || '직접 등록한 공간'].map(t => t.slice(0, 30)),
      structure: '확인 필요', available: '협의', premium: '확인 필요', options: [], walk: {},
      photo: thumbs[0], photos: thumbs, x: 50, y: 50, daysAgo: 0, tone: '#ddd',
    };
    const saved = local.set('myListings', [listing, ...myListings()].slice(0, 10));
    if (!saved) { listing.photos = thumbs.slice(0, 1); listing.photo = thumbs[0]; local.set('myListings', [listing, ...myListings()].slice(0, 5)); }
    const full = {};
    Object.entries(photos).forEach(([k, p]) => { if (p) full[k] = p; });
    session.set('regPhotos', full);
    session.set('lastRegistered', id);
    router.push('/register/done');
  }

  return (
    <main className="app" style={{ paddingBottom: 40 }}>
      <TopBar title="빈 공간 등록하기" />
      <div style={{ height: 4, background: 'var(--line-2)' }}><div style={{ height: 4, width: ai ? '100%' : '50%', background: 'var(--ink)', transition: 'width .3s' }} /></div>
      <div className="page">
        <h1 className="h1">공간 사진을 올려주세요</h1>
        <p className="sub">사진을 보고 AI가 공간 유형과 소개 문구 '초안'을 채워요. 면적·가격은 직접 입력해요.</p>

        <div style={{ marginTop: 18 }}><PhotoSlots labels={LABELS} photos={photos} onChange={p => { setPhotos(p); }} /></div>

        <button className="btn btn-outline" style={{ marginTop: 12 }} disabled={!count || aiLoading} onClick={runAI}>
          {aiLoading ? <><span className="spinner dark" /> 사진을 살펴보는 중…</> : ai ? 'AI 초안 다시 만들기' : `AI로 등록 초안 만들기 (${count}장)`}
        </button>
        {aiErr && <p className="error" style={{ marginTop: 10 }}>{aiErr}</p>}

        {ai && (
          <div className="card gray row" style={{ marginTop: 14, alignItems: 'flex-start' }}>
            <span className="ph" style={{ width: 44, height: 44, borderRadius: '50%', background: '#fff', borderStyle: 'solid', flex: 'none' }}>AI</span>
            <div>
              <b>AI 초안 완료</b> · 아래 내용을 확인하고 고쳐 주세요.
              {ai.demo && <div className="small" style={{ color: '#7a5a00' }}>API 키가 없어 시연용 예시 결과예요.</div>}
              <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7 }}>
                {ai.observations.map((o, i) => <li key={i}>{o.text} <span className="small">({o.evidence})</span></li>)}
              </ul>
            </div>
          </div>
        )}

        {ai?.photo_missions?.length > 0 && (
          <div className="card" style={{ marginTop: 12 }}>
            <b>📸 이 사진도 있으면 문의가 줄어요</b>
            <ul className="list-plain">{ai.photo_missions.map((m, i) => <li key={i}><b>{m.title}</b> <span className="small">— {m.reason}</span></li>)}</ul>
          </div>
        )}

        <div className="label">공간 유형 {ai && <span className="badge outline">사진 추정 · 확인 필요</span>}</div>
        <div className="chips">{SPACE_TYPES.map(t => <button key={t} className={`chip ${type === t ? 'on' : ''}`} onClick={() => setType(t)}>{t}</button>)}</div>
        {ai?.type_reason && <p className="small" style={{ marginTop: 6 }}>근거: {ai.type_reason}</p>}

        <div className="label">면적 · 층수 <span className="badge soft">직접 입력</span></div>
        <div className="row">
          <div className="searchbar grow" style={{ height: 52 }}>
            <input inputMode="decimal" value={area} onChange={e => setArea(e.target.value.replace(/[^\d.]/g, ''))} placeholder="면적 (예: 33)" />
            <span className="muted">㎡</span>
          </div>
          <select className="select" style={{ width: '42%' }} value={floor} onChange={e => setFloor(e.target.value)}>
            {FLOORS.map(f => <option key={f}>{f}</option>)}
          </select>
        </div>
        {ai?.floor_hint && <p className="small" style={{ marginTop: 6 }}>사진 참고: {ai.floor_hint}</p>}

        <div className="label">주소</div>
        <div className="row">
          <select className="select" style={{ width: '42%' }} value={dong} onChange={e => setDong(e.target.value)}>{DONGS.map(d => <option key={d}>{d}</option>)}</select>
          <input className="input grow" value={addr} onChange={e => setAddr(e.target.value)} placeholder="상세주소 (선택)" maxLength={40} />
        </div>

        <div className="label">거래 유형</div>
        <div className="chips">{DEALS.map(d => <button key={d} className={`chip ${deal === d ? 'on' : ''}`} onClick={() => setDeal(d)}>{d}</button>)}</div>

        {deal !== '무상 임대' && (
          <>
            <div className="label">희망 가격 <span className="badge outline">주변 데이터 비교 · 확인 필요</span></div>
            {deal === '월세' && (
              <div className="row">
                <div className="searchbar grow" style={{ height: 52 }}><input inputMode="numeric" value={deposit} onChange={e => setDeposit(e.target.value.replace(/\D/g, ''))} placeholder="보증금" /><span className="muted">만원</span></div>
                <div className="searchbar grow" style={{ height: 52 }}><input inputMode="numeric" value={rent} onChange={e => setRent(e.target.value.replace(/\D/g, ''))} placeholder="월세" /><span className="muted">만원</span></div>
              </div>
            )}
            {deal === '전세' && <div className="searchbar" style={{ height: 52 }}><input inputMode="numeric" value={deposit} onChange={e => setDeposit(e.target.value.replace(/\D/g, ''))} placeholder="전세 보증금" /><span className="muted">만원</span></div>}
            {deal === '매매' && <div className="searchbar" style={{ height: 52 }}><input inputMode="numeric" value={price} onChange={e => setPrice(e.target.value.replace(/\D/g, ''))} placeholder="매매가" /><span className="muted">만원</span></div>}
            <p className="small" style={{ marginTop: 8 }}>
              {range
                ? `참고: ${dong} ${deal} 등록 매물 ${range.count}건 비교 시 ${range.key === 'rent' ? '월세' : '금액'} ${fmtMan(range.min)}~${fmtMan(range.max)} (시연용 데이터, 보증금·면적 조건이 달라요)`
                : `참고: ${dong}에 비교할 ${deal} 등록 매물이 아직 없어요.`}
            </p>
          </>
        )}

        <div className="label">한 줄 소개 <span className="small" style={{ fontWeight: 400 }}>(선택)</span> {ai?.intro_draft && <span className="badge outline">AI 초안 · 수정 가능</span>}</div>
        <textarea className="textarea" value={intro} onChange={e => setIntro(e.target.value)} placeholder="예) 황지연못 도보 3분, 오래 비어 있던 1층 상가" maxLength={60} />

        <p className="note" style={{ marginTop: 14 }}>등록 정보는 등록자가 직접 확인한 내용으로 게시돼요. 사진에 사람 얼굴·차량 번호가 보이지 않는지 확인해 주세요. (시연 버전: 이 기기에만 저장)</p>
        {err && <p className="error" style={{ marginTop: 12 }}>{err}</p>}
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={submit} disabled={saving}>{saving ? <span className="spinner" /> : '등록하기'}</button>
      </div>
    </main>
  );
}
