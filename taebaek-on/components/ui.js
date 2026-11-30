'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const TABS = [
  { href: '/home', label: '홈', icon: '⌂' },
  { href: '/map', label: '지도', icon: '◎' },
  { href: '/ai', label: 'AI 창업/상권', icon: '✦' },
  { href: '/list', label: '리스트', icon: '≡' },
  { href: '/my', label: '마이', icon: '◡' },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav className="tabbar">
      {TABS.map(t => {
        const on = path === t.href || path.startsWith(t.href + '/');
        return (
          <Link key={t.href} href={t.href} className={on ? 'on' : ''}>
            <span className="ti">{t.icon}</span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function TopBar({ title, right }) {
  const router = useRouter();
  return (
    <header className="topbar">
      <button className="iconbtn" aria-label="뒤로" onClick={() => (window.history.length > 1 ? router.back() : router.push('/home'))}>‹</button>
      <span className="title">{title}</span>
      <div className="row">{right || <span style={{ width: 36 }} />}</div>
    </header>
  );
}

export function AiFab({ bubble = true }) {
  return (
    <div className="fab-wrap">
      {bubble && <Link href="/chat" className="fab-bubble">궁금한 건 AI에게 물어보세요</Link>}
      <Link href="/chat" className="fab" aria-label="AI 상담">AI</Link>
    </div>
  );
}

export function Photo({ tone = '#e5e5e5', label = '매물 사진', style, src }) {
  return (
    <div className="ph" style={{ background: src ? undefined : tone, ...style }}>
      {src ? <img src={src} alt={label} /> : <span>{label}</span>}
    </div>
  );
}

export function DemoTag({ text = '시연용 데이터' }) {
  return <span className="badge demo">{text}</span>;
}

export function useToast() {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 2000);
    return () => clearTimeout(t);
  }, [msg]);
  const node = msg ? <div className="toast" role="status">{msg}</div> : null;
  return [node, setMsg];
}

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
