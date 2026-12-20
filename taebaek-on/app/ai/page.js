'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Bot, Store, Search, ChartColumn, MapPin, ChevronDown } from 'lucide-react';
import { callAI, local, session } from '@/lib/client';
import { DONGS } from '@/lib/data';
import { Shell, ChatbotFab } from '@/components/shell';
import { AiTabs, StepTitle, Hero, aiStyles as a } from '@/components/ai';
import s from './ai.module.css';

const FIELDS = [['요식', '뷰티', '패션', '일반사무', '의료건강'], ['제조업', '숙박', '유통', '교육', '건설']];
const BUDGETS = ['1,000만원 미만', '1,000만원 ~ 3,000만원', '3,000만원 ~ 5,000만원', '5,000만원 ~ 1억원', '1억원 이상'];

// Figma: AI_창업설계 (363:911)
function PlanForm() {
  const router = useRouter();
  const [cats, setCats] = useState([]);
  const [budget, setBudget] = useState('');
  const [detail, setDetail] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function submit() {
    if (!cats.length) { setErr('관심 있는 분야를 하나 이상 골라 주세요.'); return; }
    setLoading(true); setErr('');
    const conditions = { categories: cats, budget, detail };
    try {
      const r = await callAI({ task: 'plan', conditions });
      session.set('planResult', { result: r.result, demo: r.demo, fallback: !!r.fallback, conditions, at: Date.now() });
      router.push('/ai/report');
    } catch (e) { setErr(e.message); setLoading(false); }
  }

  return (
    <div className={s.col}>
      <Hero badge="AI STARTUP GUIDE" BadgeIcon={Bot} title={'창업을 시작해\n볼까요?'} sub="몇 가지 질문에 답하면 맞춤 리포트를 드려요." mascot="/img/mascot-happy.png" />

      <section className={s.sec1}>
        <StepTitle n={1}>관심 있는 분야는?</StepTitle>
        <div className={s.chipGrid}>
          {FIELDS.flat().map(c => {
            const on = cats.includes(c);
            return (
              <button key={c} className={`${s.aiChip} ${on ? s.aiChipOn : ''}`} aria-pressed={on} onClick={() => { setErr(''); setCats(on ? cats.filter(x => x !== c) : [...cats, c]); }}>{c}</button>
            );
          })}
        </div>
      </section>

      <section className={s.secPad}>
        <StepTitle n={2}>준비한 예산은?</StepTitle>
        <div className={`${s.dropdown} ${budget ? s.filled : ''}`}>
          <select value={budget} onChange={e => setBudget(e.target.value)} aria-label="준비한 예산">
            <option value="">예산 범위를 선택하세요</option>
            {BUDGETS.map(b => <option key={b}>{b}</option>)}
          </select>
          <ChevronDown size={16} />
        </div>
      </section>

      <section className={s.secPad}>
        <StepTitle n={3}>자세히 알려주세요</StepTitle>
        <textarea className={s.textarea} value={detail} onChange={e => setDetail(e.target.value)} maxLength={500} placeholder={'준비 중인 아이템이나 원하는 위치,\n걱정되는 점을 자유롭게 적어주세요.'} />
      </section>

      {err && <p className="error" style={{ margin: '0 16px' }}>{err}</p>}
      <button className={a.btnM} onClick={submit} disabled={loading}>
        {loading ? <><span className="spinner" />리포트를 만드는 중…</> : <><Store size={18} />맞춤 창업 리포트 받기</>}
      </button>
    </div>
  );
}

// Figma: AI_상권분석 (363:1136)
function MarketForm({ initial }) {
  const router = useRouter();
  const [dong, setDong] = useState(initial || '');
  const [focus, setFocus] = useState(false);
  const go = () => {
    const d = (dong || '황지동').trim();
    local.set('recentDongs', [d, ...local.get('recentDongs', []).filter(x => x !== d)].slice(0, 5));
    router.push(`/ai/market?dong=${encodeURIComponent(d)}`);
  };
  const quick = DONGS.filter(d => d.includes(dong.trim()) && d !== dong.trim()).slice(0, 4);
  return (
    <div className={s.col}>
      <Hero dark badge="AI DISTRICT REPORT" BadgeIcon={Bot} title={'상권을 분석해\n볼까요?'} sub="몇 가지 질문에 답하면 맞춤 리포트를 드려요." mascot="/img/mascot-look.png" />

      <section className={s.secPad}>
        <StepTitle n={1}>어느 동네 상권이 궁금하세요?</StepTitle>
        <form onSubmit={e => { e.preventDefault(); go(); }} className={`${s.search} ${focus || dong ? s.searchOn : ''}`}>
          <Search size={18} />
          <input value={dong} onChange={e => setDong(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} placeholder="동네 입력 (예: 황지동)" />
        </form>
        {focus && quick.length > 0 && (
          <div className={s.suggest}>{quick.map(d => <button key={d} onMouseDown={() => setDong(d)}>{d}</button>)}</div>
        )}
      </section>

      <section className={s.secPad}>
        <StepTitle n={2}>지도에서 선택해 볼까요?</StepTitle>
        <div className={s.mapBox}>
          <img src="/img/map-small.jpg" alt="태백시 황지동 상권 지도 (시연용 이미지)" />
          <button className={s.mapPin} onClick={() => setDong('황지동')} aria-label="황지동을 분석 위치로 선택">
            <span className={s.mapPinDot}><MapPin size={20} fill="#fff" strokeWidth={1.5} /></span>
            <span className={s.mapPinLabel}>{dong.trim() ? `${dong.trim()} 분석` : '분석 위치'}</span>
          </button>
        </div>
      </section>

      <button className={a.btnM} onClick={go}><ChartColumn size={18} />상권 분석 리포트 받기</button>
    </div>
  );
}

function AiInner() {
  const sp = useSearchParams();
  const tab = sp.get('tab') === 'market' ? 'market' : 'plan';
  return (
    <Shell active="/ai">
      <AiTabs tab={tab} />
      {tab === 'plan' ? <PlanForm /> : <MarketForm initial={sp.get('dong') || ''} />}
      <div style={{ height: 110 }} />
      <ChatbotFab />
    </Shell>
  );
}

export default function AiPage() {
  return <Suspense><AiInner /></Suspense>;
}
