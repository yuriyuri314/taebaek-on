'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { House, MapPin, Sparkles, ClipboardList, User, Heart, LogIn } from 'lucide-react';
import { local } from '@/lib/client';

export function StatusBar() {
  return (
    <div className="statusbar" aria-hidden="true">
      <span className="time">9:41</span>
      <span className="icons">
        <span className="signal">{[4, 6, 8, 10].map(h => <i key={h} style={{ height: h }} />)}</span>
        <span className="wifi-dot" />
        <span className="battery"><i /></span>
      </span>
    </div>
  );
}

export function Header() {
  return (
    <header className="header">
      <Link href="/home" className="logo" aria-label="태백on 홈"><img src="/img/logo.png" alt="태백on" /></Link>
      <div className="actions">
        <Link href="/my/likes" className="icon-btn" aria-label="찜한 공간"><Heart size={22} strokeWidth={1.7} /></Link>
        <Link href="/my" className="icon-btn" aria-label="로그인"><LogIn size={22} strokeWidth={1.7} /></Link>
      </div>
    </header>
  );
}

const TABS = [
  { href: '/home', label: '홈', Icon: House },
  { href: '/map', label: '지도', Icon: MapPin },
  { href: '/ai', label: 'AI', Icon: Sparkles },
  { href: '/list', label: '리스트', Icon: ClipboardList },
  { href: '/my', label: '마이', Icon: User },
];

export function BottomNav({ active }) {
  const path = usePathname();
  return (
    <div className="bottom-fixed">
      <nav className="bottom-nav">
        {TABS.map(({ href, label, Icon }) => {
          const on = active ? active === href : path === href || path.startsWith(href + '/');
          return (
            <Link key={href} href={href} className={`nav-btn ${on ? 'on' : ''}`}>
              <Icon fill={on && label !== 'AI' ? 'rgba(0,154,184,.12)' : 'none'} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="home-indicator" />
    </div>
  );
}

// 모든 화면: 상단 스테이터스바+헤더, 하단 바텀네비+인디케이터 고정 (Figma 주의사항)
export function Shell({ children, header = true, active, className = '', top = null, style }) {
  return (
    <main className={`app ${header ? '' : 'no-header'} ${className}`} style={style}>
      <div className="top-fixed">
        <StatusBar />
        {header && <Header />}
        {top}
      </div>
      {children}
      <BottomNav active={active} />
    </main>
  );
}

export function ChatbotFab({ bubble = true }) {
  // 말풍선은 처음에만 보이고, 화면을 내리면 접혀서 입력칸·버튼을 가리지 않음
  const [folded, setFolded] = useState(false);
  useEffect(() => {
    const onScroll = () => setFolded(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <Link href="/ai/chat" className="chatbot-fab" aria-label="태백이 AI에게 물어보기">
      {bubble && <span className={`bubble ${folded ? 'folded' : ''}`}>궁금한 건 태백이에게 물어보세요</span>}
      <span className="avatar"><img src="/img/mascot-chat.png" alt="" /></span>
    </Link>
  );
}

// show('문구') 또는 show({ text: '저장했어요', href: '/my/reports', label: '보기' })
export function useToast() {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), typeof msg === 'object' ? 3200 : 1800);
    return () => clearTimeout(t);
  }, [msg]);
  if (!msg) return [null, setMsg];
  if (typeof msg === 'string') return [<div className="toast" role="status">{msg}</div>, setMsg];
  return [
    <div className="toast toast-action" role="status" aria-live="polite">
      <span>{msg.text}</span>
      {msg.href && <Link href={msg.href} className="toast-link">{msg.label || '보기'}</Link>}
    </div>,
    setMsg,
  ];
}

// 캐러셀: 터치 스와이프 + 마우스 드래그
export function useDragScroll(initialIndex = 0, key = null) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Figma처럼 n번째 카드가 가운데 오도록 시작
    const child = el.children[initialIndex];
    if (initialIndex && child) {
      el.style.scrollSnapType = 'none';
      el.scrollLeft = child.offsetLeft - (el.clientWidth - child.clientWidth) / 2;
      requestAnimationFrame(() => { el.style.scrollSnapType = ''; });
    }
    let down = false, startX = 0, startLeft = 0, moved = false;
    const onDown = e => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; startX = e.clientX; startLeft = el.scrollLeft;
    };
    const onMove = e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; el.classList.add('dragging'); }
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      setTimeout(() => el.classList.remove('dragging'), 0);
    };
    const onClick = e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('click', onClick, true);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('click', onClick, true);
    };
  }, [key]);
  return ref;
}

export function LikeButton({ id, className = 'like-btn' }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(local.get('favorites', []).includes(id)), [id]);
  return (
    <button
      className={`${className} ${on ? 'on' : ''}`}
      aria-label={on ? '찜 해제' : '찜하기'}
      aria-pressed={on}
      onClick={e => {
        e.preventDefault(); e.stopPropagation();
        const favs = local.get('favorites', []);
        const next = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id];
        local.set('favorites', next);
        setOn(next.includes(id));
      }}
    >
      <Heart />
    </button>
  );
}

export function useBack(fallback = '/home') {
  const router = useRouter();
  return () => (window.history.length > 1 ? router.back() : router.push(fallback));
}
