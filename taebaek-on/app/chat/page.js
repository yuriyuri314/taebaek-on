'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { LISTINGS, priceText } from '@/lib/data';
import { callAI, resizeImage, session } from '@/lib/client';
import { TopBar } from '@/components/ui';

const QUICK = ['예산 3천으로 가능한 업종?', '황지동 상권 어때?', '받을 수 있는 지원금'];
const GREETING = { role: 'model', text: '안녕하세요! 태백 창업을 도와드리는 AI예요.\n무엇이 궁금하세요? 공간 사진을 올려서 물어볼 수도 있어요.' };

function Bubble({ m }) {
  const ids = [...new Set([...(m.text.matchAll(/\[매물:(\d+)\]/g))].map(x => x[1]))];
  const text = m.text.replace(/\[매물:(\d+)\]/g, '(매물 $1)');
  return (
    <div className={`msg ${m.role === 'user' ? 'me' : ''}`}>
      {m.role !== 'user' && <span className="av">AI</span>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '82%' }}>
        <div className="bubble" style={{ maxWidth: '100%' }}>
          {m.image && <img src={m.image} alt="첨부 사진" />}
          {text}
        </div>
        {ids.map(id => {
          const l = LISTINGS.find(x => x.id === id);
          if (!l) return null;
          return (
            <Link key={id} href={`/listing/${id}`} className="card row" style={{ padding: 12, gap: 12 }}>
              <span className="ph" style={{ width: 60, height: 60, background: l.tone }}>사진</span>
              <span><b>추천 매물 · {priceText(l)}</b><br /><span className="small">{l.dong} · {l.area}㎡ · {l.floor}층 · 시연용</span><br /><span className="small">상세보기 ›</span></span>
            </Link>
          );
        })}
        {m.demo && <span className="badge demo">시연용 예시 답변</span>}
      </div>
    </div>
  );
}

// 12 AI 창업 상담
export default function Chat() {
  const [msgs, setMsgs] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const endRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    const seed = session.get('chatSeed', null);
    if (seed) { setInput(seed); session.set('chatSeed', null); }
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, loading]);

  async function send(text = input) {
    const t = text.trim();
    if (!t || loading) return;
    setErr('');
    const userMsg = { role: 'user', text: t, image: image?.dataUrl };
    const next = [...msgs, userMsg];
    setMsgs(next);
    setInput('');
    const img = image;
    setImage(null);
    setLoading(true);
    try {
      const r = await callAI({
        task: 'chat',
        messages: next.filter(m => m !== GREETING).slice(-10).map(m => ({ role: m.role, text: m.text })),
        image: img ? { label: '사진', data: img.data, mimeType: img.mimeType } : undefined,
      });
      setMsgs(m => [...m, { role: 'model', text: r.text, demo: r.demo }]);
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  }

  async function attach(file) {
    if (!file) return;
    try { setImage(await resizeImage(file)); } catch (e) { setErr(e.message); }
  }

  return (
    <main className="app" style={{ paddingBottom: 90 }}>
      <TopBar title="AI 창업 상담" />
      <p className="small" style={{ textAlign: 'center', marginTop: 12 }}>창업·상권·매물 무엇이든 물어보세요</p>
      <div className="msgs">
        {msgs.map((m, i) => <Bubble key={i} m={m} />)}
        {msgs.length === 1 && (
          <div className="chips" style={{ paddingLeft: 50 }}>
            {QUICK.map(q => <button key={q} className="chip" onClick={() => send(q)}>{q}</button>)}
            <button className="chip" onClick={() => fileRef.current?.click()}>📷 사진으로 질문하기</button>
          </div>
        )}
        {loading && <div className="msg"><span className="av">AI</span><div className="bubble"><span className="spinner dark" style={{ display: 'inline-block' }} /></div></div>}
        {err && <p className="error">{err}</p>}
        <div ref={endRef} />
      </div>

      {image && (
        <div style={{ position: 'fixed', bottom: 76, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, padding: '0 16px', zIndex: 29 }}>
          <div className="card row" style={{ padding: 8 }}>
            <img src={image.dataUrl} alt="첨부할 사진" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }} />
            <span className="small grow">사진을 함께 보내요. 질문을 입력하세요 (예: 이 벽으로 전시를 만들 수 있을까?)</span>
            <button className="small" onClick={() => setImage(null)}>✕</button>
          </div>
        </div>
      )}

      <form className="composer" onSubmit={e => { e.preventDefault(); send(); }}>
        <button type="button" className="plus" onClick={() => fileRef.current?.click()}>+ 사진</button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => { attach(e.target.files?.[0]); e.target.value = ''; }} />
        <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="메시지를 입력하세요" maxLength={500} />
        <button type="submit" className="send" disabled={loading} aria-label="보내기">↑</button>
      </form>
    </main>
  );
}
