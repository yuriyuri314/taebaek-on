'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui';

// 01 로그인
export default function Login() {
  const router = useRouter();
  const [toast, show] = useToast();
  const social = name => {
    show(`${name} 로그인은 시연용이에요. 둘러보기로 이동해요`);
    setTimeout(() => router.push('/home'), 900);
  };
  return (
    <main className="app" style={{ display: 'flex', flexDirection: 'column', padding: '0 24px 32px' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 80 }}>
        <div className="ph" style={{ width: 96, height: 96, borderRadius: 26, fontSize: 13 }}>로고</div>
        <h1 style={{ fontSize: 32, fontWeight: 800, margin: '24px 0 12px' }}>태백 on</h1>
        <p style={{ textAlign: 'center', color: 'var(--ink-2)', lineHeight: 1.6, margin: 0 }}>
          태백의 빈집·유휴공간과<br />청년 창업을 AI로 연결해요
        </p>
      </div>
      <div className="stack" style={{ marginTop: 40 }}>
        {['카카오', '네이버', 'Google'].map(n => (
          <button key={n} className="btn btn-outline" onClick={() => social(n)}>
            <span style={{ width: 22, height: 22, borderRadius: 6, background: '#c4c4c4' }} />
            {n}로 시작하기
          </button>
        ))}
        <button className="btn btn-primary" onClick={() => social('이메일')}>이메일로 로그인</button>
        <div className="row" style={{ justifyContent: 'center', gap: 18, color: 'var(--ink-2)', fontSize: 14, paddingTop: 8 }}>
          <button onClick={() => social('회원가입')}>회원가입</button>
          <span className="muted">|</span>
          <Link href="/home">로그인 없이 둘러보기</Link>
        </div>
      </div>
      {toast}
    </main>
  );
}
