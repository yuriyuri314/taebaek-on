'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { LISTINGS, priceText } from '@/lib/data';
import { callAI, session } from '@/lib/client';
import { Shell, useBack } from '@/components/shell';
import s from './chat.module.css';

const GREETING = { role: 'model', text: '안녕하세요! 태백에서 창업을 준비하고 계신가요? 업종 추천, 지원사업, 상권 정보까지 궁금한 내용을 편하게 물어보세요.' };

function Bubble({ m }) {
  const ids = [...new Set([...m.text.matchAll(/\[매물:([A-Z]+-\d+)\]/g)].map(x => x[1]))];
  // 매물 태그는 아래 카드로 보여주고, 글 안에서는 '황지자유시장 1층 매물'처럼 이름으로 바꿈
  const label = id => { const l = LISTINGS.find(x => x.id === id); return l ? `${l.place} ${l.floor > 0 ? l.floor + '층' : '지하'} 매물` : '추천 매물'; };
  const text = m.text.replace(/\[매물:([A-Z]+-\d+)\]/g, (_, id) => label(id)).replace(/\s+\n/g, '\n');
  if (m.role === 'user') return <div className={`${s.row} ${s.me}`}><div className={s.userBubble}>{m.text}</div></div>;
  return (
    <div className={s.row}>
      <span className={s.av}><img src="/img/mascot-chat.png" alt="" /></span>
      <div className={s.botCol}>
        <div className={s.botBubble}>{text}</div>
        {ids.map(id => {
          const l = LISTINGS.find(x => x.id === id);
          return l && (
            <Link key={id} href={`/listing/${id}?from=list`} className={s.card}>
              <img src={`/img/${l.thumb || l.img}.png`} alt="" />
              <span><b>{priceText(l)}</b><small>{l.dong} · {l.use} · 시연용</small></span>
            </Link>
          );
        })}
        {m.demo && <span className={s.demo}>시연용 예시 답변</span>}
      </div>
    </div>
  );
}

// Figma: AI_채팅 (363:1369)
export default function Chat() {
  const back = useBack('/ai');
  const [msgs, setMsgs] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const endRef = useRef(null);
  const taRef = useRef(null);

  useEffect(() => {
    const seed = session.get('chatSeed', null);
    if (seed) { setInput(seed); session.set('chatSeed', null); }
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, loading]);
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = '40px';
    ta.style.height = Math.min(80, ta.scrollHeight) + 'px';
  }, [input]);

  async function send() {
    const t = input.trim();
    if (!t) { taRef.current?.focus(); return; }
    if (loading) return;
    setErr('');
    const next = [...msgs, { role: 'user', text: t }];
    setMsgs(next); setInput(''); setLoading(true);
    try {
      const r = await callAI({ task: 'chat', messages: next.slice(-10).map(m => ({ role: m.role, text: m.text })) });
      setMsgs(m => [...m, { role: 'model', text: r.text, demo: r.demo }]);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }

  return (
    <Shell active="/ai" className={s.page} style={{ paddingTop: 'calc(var(--top-h) + 62px)', paddingBottom: 'calc(var(--bottom-h) + 100px)', background: 'var(--g100)' }} top={
      <div className={s.subHead}>
        <button className={s.back} onClick={back} aria-label="채팅에서 나가기"><ArrowLeft size={20} /></button>
        <span className={s.headAv}><img src="/img/mascot-chat.png" alt="" /></span>
        <h1>태백이 AI</h1>
      </div>
    }>
      <div className={s.msgs}>
        {msgs.map((m, i) => <Bubble key={i} m={m} />)}
        {loading && (
          <div className={s.row}>
            <span className={s.av}><img src="/img/mascot-chat.png" alt="" /></span>
            <div className={s.botBubble}><span className={s.typing}><i /><i /><i /></span></div>
          </div>
        )}
        {err && <p className="error">{err}</p>}
        <div ref={endRef} />
      </div>

      <div className={s.composerWrap}>
        <form className={s.composer} onSubmit={e => { e.preventDefault(); send(); }}>
          <textarea
            ref={taRef} rows={1} value={input} maxLength={500}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
            placeholder="창업에 대해 궁금한 점을 물어보세요"
          />
          <button type="submit" className={s.send} disabled={loading} aria-label="메시지 보내기"><Send size={16} /></button>
        </form>
        <p className={s.disclaimer}>AI 답변은 참고용이며 주요 정보는 다시 확인해 주세요.</p>
      </div>
    </Shell>
  );
}
