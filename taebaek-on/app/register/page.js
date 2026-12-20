'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Building2, Camera, ChevronDown, Plus, Sparkles, X, MapPin } from 'lucide-react';
import { DEAL_TYPES, DONG_NAMES, DONG_PINS, USE_OPTIONS, pyeong } from '@/lib/data';
import { callAI, myListings, resizeImage, saveMyListing, thumbFromDataUrl } from '@/lib/client';
import { Shell, useBack } from '@/components/shell';
import { StepTitle, Hero, aiStyles as a } from '@/components/ai';
import f from '../ai/ai.module.css';
import s from './register.module.css';

const FLOORS = [{ v: -1, t: '지하' }, { v: 1, t: '1층' }, { v: 2, t: '2층' }, { v: 3, t: '3층' }, { v: 4, t: '4층 이상' }];
const OPTIONS = ['냉난방', '주방', '화장실', '주차', '간판'];
const MAX_PHOTOS = 3;

function Chip({ on, children, onClick }) {
  return <button type="button" className={`${s.chip} ${on ? s.chipOn : ''}`} aria-pressed={on} onClick={onClick}>{children}</button>;
}

function NumField({ label, unit, value, onChange, placeholder }) {
  return (
    <label className={`${s.num} ${value ? s.numOn : ''}`}>
      <span className={s.numLabel}>{label}</span>
      <input inputMode="numeric" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))} />
      <span className={s.unit}>{unit}</span>
    </label>
  );
}

// 빈 공간 등록 — Figma에 없는 화면이라 AI 창업설계 폼과 같은 구성 요소로 만듦
export default function RegisterPage() {
  const router = useRouter();
  const back = useBack('/my');
  const fileRef = useRef(null);
  const [mineCount, setMineCount] = useState(0);
  useEffect(() => { setMineCount(myListings().length); }, []);

  const [photos, setPhotos] = useState([]); // { dataUrl, data, mimeType }
  const [ai, setAi] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiErr, setAiErr] = useState('');

  const [dong, setDong] = useState('');
  const [detail, setDetail] = useState('');
  const [use, setUse] = useState('');
  const [area, setArea] = useState('');
  const [floor, setFloor] = useState(null);
  const [deal, setDeal] = useState('월세');
  const [deposit, setDeposit] = useState('');
  const [rent, setRent] = useState('');
  const [price, setPrice] = useState('');
  const [options, setOptions] = useState([]);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  // 입력을 고치면 이전 안내 문구는 지움
  useEffect(() => { setErr(''); }, [photos, dong, use, area, floor, deal, deposit, rent, price]);

  async function addPhotos(e) {
    const files = [...(e.target.files || [])].slice(0, MAX_PHOTOS - photos.length);
    e.target.value = '';
    setAiErr('');
    const next = [];
    for (const file of files) {
      try { next.push(await resizeImage(file, 900, 0.72)); } catch (er) { setAiErr(er.message); }
    }
    if (next.length) { setPhotos(p => [...p, ...next].slice(0, MAX_PHOTOS)); setAi(null); }
  }
  const removePhoto = i => { setPhotos(p => p.filter((_, k) => k !== i)); setAi(null); };

  async function analyze() {
    if (!photos.length) { setAiErr('공간 사진을 먼저 올려 주세요.'); return; }
    setAiLoading(true); setAiErr('');
    try {
      const info = [dong, use, area && `${area}㎡`].filter(Boolean).join(', ');
      const res = await callAI({ task: 'space', info, images: photos.map(p => ({ data: p.data, mimeType: p.mimeType })) });
      const r = res.result;
      setAi({ ...r, demo: res.demo, fallback: !!res.fallback });
      setUse(r.use);
      if (r.options?.length) setOptions(o => [...new Set([...o, ...r.options])]);
    } catch (er) {
      setAiErr(er.message);
    } finally {
      setAiLoading(false);
    }
  }

  async function submit() {
    const n = v => Number(v) || 0;
    const miss = !photos.length ? '공간 사진을 한 장 이상 올려 주세요.'
      : !dong ? '공간이 있는 동네를 골라 주세요.'
      : !use ? '건물용도를 골라 주세요. (AI 분석을 누르면 자동으로 골라져요)'
      : !n(area) ? '전용 면적을 입력해 주세요.'
      : floor === null ? '층수를 골라 주세요.'
      : deal === '월세' && (!n(deposit) || !n(rent)) ? '보증금과 월세를 입력해 주세요.'
      : deal === '임대보증금' && !n(deposit) ? '보증금을 입력해 주세요.'
      : deal === '매매' && !n(price) ? '매매 가격을 입력해 주세요.' : '';
    if (miss) { setErr(miss); return; }
    setSaving(true); setErr('');
    const id = `MY-${Date.now().toString(36).slice(-4).toUpperCase()}`;
    const [px, py] = DONG_PINS[dong] || [195, 360];
    const jitter = () => Math.round((Math.random() - 0.5) * 30);
    const thumbUrl = await thumbFromDataUrl(photos[0].dataUrl, 260);
    const item = {
      id, mine: true, createdAt: Date.now(),
      use, sub: use, deal,
      deposit: deal === '매매' ? 0 : n(deposit), rent: deal === '월세' ? n(rent) : 0, price: deal === '매매' ? n(price) : 0,
      manage: 0, dong, place: detail.trim() ? detail.trim().split(/\s+/)[0].slice(0, 12) : dong,
      floor, totalFloors: Math.max(floor, 1), area: n(area), walk: 0, zone: `${dong} 일대`,
      addr: `강원특별자치도 태백시 ${dong}${detail.trim() ? ' ' + detail.trim() : ''}`,
      available: '협의', options,
      pin: [Math.min(340, Math.max(20, px + jitter())), Math.min(700, Math.max(40, py + jitter()))],
      photos: photos.map(p => p.dataUrl), thumbUrl,
      ai: ai ? { use: ai.use, summary: ai.summary, recommend: ai.recommend, demo: ai.demo } : null,
    };
    if (!saveMyListing(item)) { setSaving(false); setErr('이 기기의 저장 공간이 부족해요. 사진 수를 줄여 다시 시도해 주세요.'); return; }
    router.push(`/register/done?id=${id}`);
  }

  const top = (
    <div className={s.subHead}>
      <button className={s.backBtn} onClick={back} aria-label="뒤로"><ArrowLeft size={20} /></button>
      <div className={s.subText}>
        <h1>빈 공간 등록하기</h1>
        <p>사진과 기본 정보만 넣으면 AI가 정리해 드려요</p>
      </div>
      {mineCount > 0 && <Link href="/my/likes?tab=mine" className={s.mineLink}>내 공간 {mineCount}</Link>}
    </div>
  );

  return (
    <Shell active="none" className={s.page}>
      {top}
      <div className={s.col}>
        <Hero badge="SPACE REGISTER" BadgeIcon={Building2} title={'비어 있는 공간을\n등록해 볼까요?'} sub="청년 창업가에게 공간을 연결해 드려요." mascot="/img/mascot-point-hero.png" />

        <section className={s.sec}>
          <StepTitle n={1}>공간 사진을 올려 주세요</StepTitle>
          <p className={s.help}>최대 {MAX_PHOTOS}장 · 첫 번째 사진이 대표 사진이 돼요</p>
          <div className={s.photos}>
            {photos.map((p, i) => (
              <div key={i} className={s.photo}>
                <img src={p.dataUrl} alt={`올린 사진 ${i + 1}`} />
                {i === 0 && <span className={s.rep}>대표</span>}
                <button type="button" className={s.del} onClick={() => removePhoto(i)} aria-label={`사진 ${i + 1} 빼기`}><X size={14} /></button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button type="button" className={s.addPhoto} onClick={() => fileRef.current?.click()}>
                {photos.length ? <Plus size={22} /> : <Camera size={22} />}
                <span>{photos.length ? '사진 추가' : '사진 올리기'}</span>
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={addPhotos} />
          </div>
          <button type="button" className={s.aiBtn} onClick={analyze} disabled={aiLoading}>
            {aiLoading ? <><span className="spinner" />태백이가 사진을 보고 있어요…</> : <><Sparkles size={16} />AI로 사진 분석하기</>}
          </button>
          {aiErr && <p className="error" role="alert">{aiErr}</p>}
          {ai && (
            <div className={`${s.aiCard} fade-in`}>
              <span className={s.aiTag}><Sparkles size={12} />AI 분석 결과{ai.fallback ? ' (예시 · AI 사용량이 많아요)' : ai.demo ? ' (시연용)' : ''}</span>
              <p className={s.aiSummary}>{ai.summary}</p>
              <dl className={s.aiDl}>
                <dt>건물용도</dt><dd>{ai.use}</dd>
                <dt>어울리는 업종</dt><dd>{ai.recommend.join(' · ')}</dd>
                {ai.options?.length > 0 && <><dt>보이는 옵션</dt><dd>{ai.options.join(' · ')}</dd></>}
              </dl>
              <p className={s.aiNote}>건물용도와 옵션을 아래에 자동으로 채웠어요. 다르면 직접 고쳐 주세요.</p>
            </div>
          )}
        </section>

        <section className={s.sec}>
          <StepTitle n={2}>공간이 어디에 있나요?</StepTitle>
          <div className={`${f.dropdown} ${s.full} ${dong ? f.filled : ''}`}>
            <select value={dong} onChange={e => setDong(e.target.value)} aria-label="동네 선택">
              <option value="">동네를 선택하세요</option>
              {DONG_NAMES.map(d => <option key={d} value={d}>태백시 {d}</option>)}
            </select>
            <ChevronDown size={18} />
          </div>
          <label className={`${f.search} ${s.addr} ${detail ? f.searchOn : ''}`}>
            <MapPin size={18} />
            <input value={detail} onChange={e => setDetail(e.target.value.slice(0, 40))} placeholder="상세 주소 (예: 황지로 118, 2층)" />
          </label>
        </section>

        <section className={s.sec}>
          <StepTitle n={3}>어떤 공간인가요?</StepTitle>
          <p className={s.label}>건물용도{ai && use === ai.use ? <em> · AI 분류</em> : ''}</p>
          <div className={s.chips}>{USE_OPTIONS.map(u => <Chip key={u} on={use === u} onClick={() => setUse(u)}>{u}</Chip>)}</div>
          <p className={s.label}>층수</p>
          <div className={s.chips}>{FLOORS.map(x => <Chip key={x.v} on={floor === x.v} onClick={() => setFloor(x.v)}>{x.t}</Chip>)}</div>
          <p className={s.label}>전용 면적</p>
          <NumField label="면적" unit="㎡" value={area} onChange={setArea} placeholder="예: 52" />
          {Number(area) > 0 && <p className={s.help}>약 {pyeong(Number(area))}평</p>}
        </section>

        <section className={s.sec}>
          <StepTitle n={4}>거래 조건을 알려 주세요</StepTitle>
          <div className={s.chips}>{DEAL_TYPES.map(d => <Chip key={d} on={deal === d} onClick={() => setDeal(d)}>{d}</Chip>)}</div>
          <div className={s.nums}>
            {deal !== '매매' && <NumField label="보증금" unit="만원" value={deposit} onChange={setDeposit} placeholder="예: 1000" />}
            {deal === '월세' && <NumField label="월세" unit="만원" value={rent} onChange={setRent} placeholder="예: 55" />}
            {deal === '매매' && <NumField label="매매가" unit="만원" value={price} onChange={setPrice} placeholder="예: 18000" />}
          </div>
        </section>

        <section className={s.sec}>
          <StepTitle n={5}>있는 옵션을 골라 주세요</StepTitle>
          <div className={s.chips}>{OPTIONS.map(o => <Chip key={o} on={options.includes(o)} onClick={() => setOptions(options.includes(o) ? options.filter(x => x !== o) : [...options, o])}>{o}</Chip>)}</div>
        </section>

        <div className={s.submit}>
          {err && <p className="error" role="alert">{err}</p>}
          <button className={a.btnM} onClick={submit} disabled={saving}>
            {saving ? <><span className="spinner" />등록하는 중…</> : <><Building2 size={18} />공간 등록하기</>}
          </button>
          <p className={s.privacy}>등록한 공간은 시연용으로 이 기기에만 저장돼요.</p>
        </div>
      </div>
    </Shell>
  );
}
