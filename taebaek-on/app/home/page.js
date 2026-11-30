'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { INDUSTRIES, NOTICES, STORIES } from '@/lib/data';
import { TabBar, DemoTag, useToast } from '@/components/ui';

// 02 홈
export default function Home() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [toast, show] = useToast();
  return (
    <main className="app with-tab">
      <div className="header-plain">
        <span className="logo">태백 on</span>
        <div className="row" style={{ gap: 14 }}>
          <Link href="/my" className="row" style={{ flexDirection: 'column', gap: 2, fontSize: 11, color: 'var(--muted)' }}><span className="iconbtn">♥</span>찜</Link>
          <Link href="/" className="row" style={{ flexDirection: 'column', gap: 2, fontSize: 11, color: 'var(--muted)' }}><span className="iconbtn">◡</span>로그인</Link>
        </div>
      </div>

      <div className="page" style={{ paddingTop: 12 }}>
        <form className="searchbar" onSubmit={e => { e.preventDefault(); router.push(`/list${q ? `?q=${encodeURIComponent(q)}` : ''}`); }}>
          <span>⌕</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="동네·지역으로 매물 검색 (예: 황지동)" />
        </form>

        <div className="card gray" style={{ marginTop: 18, padding: 22 }}>
          <div className="h2" style={{ fontSize: 19 }}>빈 공간 사진 한 장으로 시작해요</div>
          <p className="sub" style={{ color: 'var(--ink-2)' }}>"이 공간, 어떤 가게가 될 수 있을까?" AI가 함께 살펴봐요</p>
          <div className="row wrap" style={{ marginTop: 14 }}>
            <Link href="/ai?mode=photo" className="chip">AI 공간 살펴보기 →</Link>
            <Link href="/ai?mode=condition" className="chip">조건으로 창업 설계 →</Link>
          </div>
        </div>

        <h2 className="h2" style={{ fontSize: 19, margin: '28px 0 16px' }}>어떤 업종을 준비하세요?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', rowGap: 18 }}>
          {INDUSTRIES.map(i => (
            <Link key={i.name} href={`/list?cat=${encodeURIComponent(i.name)}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <span className="ph" style={{ width: 64, height: 64, borderRadius: 18, fontSize: 26, borderStyle: 'solid', borderColor: 'var(--line-2)' }}>{i.icon}</span>
              {i.name}
            </Link>
          ))}
        </div>
        <p className="small" style={{ marginTop: 12 }}>※ 업종을 누르면 해당 업종에 맞는 매물 리스트로 이동해요</p>
      </div>

      <div className="between" style={{ padding: '8px 20px 12px' }}>
        <h2 className="h2" style={{ fontSize: 19 }}>공고</h2>
        <DemoTag text="예시 공고" />
      </div>
      <div className="hscroll">
        {NOTICES.map(n => (
          <button key={n.id} className="card" style={{ width: '82%', textAlign: 'left' }} onClick={() => show('실제 공고는 태백시청 누리집에서 확인하세요')}>
            <span className="chip sm" style={{ height: 26 }}>{n.status} · {n.dday}</span>
            <div className="h3" style={{ fontSize: 17, margin: '12px 0 6px' }}>{n.title}</div>
            <div className="small">{n.summary} · {n.org}</div>
          </button>
        ))}
      </div>

      <div className="between" style={{ padding: '28px 20px 12px' }}>
        <h2 className="h2" style={{ fontSize: 19 }}>태백이야기</h2>
        <span className="small">준비 중</span>
      </div>
      <div className="hscroll">
        {STORIES.map(s => (
          <div key={s.id} className="ph" style={{ width: '56%', height: 260, borderRadius: 16, background: s.tone, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', padding: 20, color: 'var(--ink-2)' }}>
            <span className="small">카드뉴스 1/{s.pages}</span>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink)', whiteSpace: 'pre-line', lineHeight: 1.4 }}>{s.title}</span>
            <span className="small">커버 이미지 영역</span>
          </div>
        ))}
      </div>
      {toast}
      <TabBar />
    </main>
  );
}
