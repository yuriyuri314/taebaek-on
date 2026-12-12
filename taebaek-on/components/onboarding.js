'use client';

import { useEffect, useRef, useState } from 'react';
import { Map, Sparkles, Phone } from 'lucide-react';
import { local } from '@/lib/client';
import s from './onboarding.module.css';

// 처음 방문한 사람에게만 보여주는 서비스 소개 3장 (팀 피드백)
const SLIDES = [
  { Icon: Map, eyebrow: '빈 공간 찾기', title: '태백의 빈 공간을\n한눈에 찾아요', sub: '지도와 리스트에서 창업하기 좋은\n빈 점포·사무실을 둘러보세요.', img: '/img/mascot-look.png' },
  { Icon: Sparkles, eyebrow: 'AI 창업 설계', title: 'AI가 창업을\n함께 설계해요', sub: '관심 분야와 예산만 고르면\n맞춤 창업 리포트와 상권 분석을 받아요.', img: '/img/mascot-happy.png' },
  { Icon: Phone, eyebrow: '바로 연결', title: '마음에 드는 공간,\n바로 연락해요', sub: '찜해 두고 비교한 뒤\n부동산에 전화·문자로 문의하거나\n상담·방문을 신청하세요.', img: '/img/mascot-idea.png' },
];
const KEY = 'onboarded';

export function Onboarding() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const track = useRef(null);

  useEffect(() => { if (!local.get(KEY, false)) setOpen(true); }, []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;
  const done = () => { local.set(KEY, true); setOpen(false); };
  const go = n => track.current?.scrollTo({ left: n * track.current.clientWidth, behavior: 'smooth' });
  const onScroll = e => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth));
  const last = i === SLIDES.length - 1;

  return (
    <div className={s.wrap} role="dialog" aria-modal="true" aria-label="태백 on 소개">
      <div className={s.top}>
        <img src="/img/logo.png" alt="태백on" className={s.logo} />
        {!last && <button className={s.skip} onClick={done}>건너뛰기</button>}
      </div>
      <div className={s.track} ref={track} onScroll={onScroll}>
        {SLIDES.map(({ Icon, eyebrow, title, sub, img }, k) => (
          <section key={k} className={s.slide} aria-hidden={k !== i}>
            <div className={s.art}>
              <span className={s.circle} />
              <img src={img} alt="" />
            </div>
            <span className={s.eyebrow}><Icon size={14} />{eyebrow}</span>
            <h2 className={s.title}>{title}</h2>
            <p className={s.sub}>{sub}</p>
          </section>
        ))}
      </div>
      <div className={s.bottom}>
        <div className={s.dots}>
          {SLIDES.map((_, k) => <button key={k} className={`${s.dot} ${k === i ? s.dotOn : ''}`} onClick={() => go(k)} aria-label={`${k + 1}번째 소개`} />)}
        </div>
        <button className={s.cta} onClick={() => (last ? done() : go(i + 1))}>{last ? '둘러보기' : '다음'}</button>
      </div>
    </div>
  );
}
