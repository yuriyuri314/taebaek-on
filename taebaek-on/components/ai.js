'use client';

import Link from 'next/link';
import s from './ai.module.css';

// 창업 설계 / 상권 분석 탭
export function AiTabs({ tab }) {
  return (
    <div className={s.tabs}>
      <Link href="/ai" className={tab === 'plan' ? s.on : ''}>창업 설계</Link>
      <Link href="/ai?tab=market" className={tab === 'market' ? s.on : ''}>상권 분석</Link>
      <span className={s.bar} style={{ transform: `translateX(${tab === 'market' ? 100 : 0}%)` }} />
    </div>
  );
}

export function StepTitle({ n, children }) {
  return (
    <div className={s.step}>
      <span className={s.num}>{n}</span>
      <h2>{children}</h2>
    </div>
  );
}

export function Hero({ dark = false, badge, BadgeIcon, title, sub, mascot }) {
  return (
    <div className={`${s.hero} ${dark ? s.heroDark : ''}`}>
      <span className={s.heroGlow} />
      <img className={s.heroMascot} src={mascot} alt="" />
      <div className={s.heroText}>
        <span className={s.heroBadge}><BadgeIcon size={14} />{badge}</span>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
    </div>
  );
}

export { s as aiStyles };
