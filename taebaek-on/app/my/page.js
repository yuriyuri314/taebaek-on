'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LISTINGS, priceText } from '@/lib/data';
import { local, myListings, session } from '@/lib/client';
import { TabBar, Photo, useToast } from '@/components/ui';

// 13 마이페이지
export default function My() {
  const router = useRouter();
  const [state, setState] = useState(null);
  const [toast, show] = useToast();

  useEffect(() => {
    const mine = myListings();
    const all = [...mine, ...LISTINGS];
    const find = id => all.find(l => l.id === id);
    setState({
      favs: local.get('favorites', []).map(find).filter(Boolean),
      recent: local.get('recent', []).map(find).filter(Boolean),
      mine,
      reports: local.get('reports', []),
    });
  }, []);

  if (!state) return <main className="app with-tab"><TabBar /></main>;

  function openReport(rp) {
    if (rp.kind === '창업 리포트') { session.set('openReport', rp.data); router.push('/ai/report'); }
    else { session.set('spaceResult', rp.data); router.push('/ai/space-result'); }
  }

  return (
    <main className="app with-tab">
      <div className="row" style={{ padding: '20px 20px 18px', gap: 16 }}>
        <span className="ph" style={{ width: 72, height: 72, borderRadius: '50%' }}>아바타</span>
        <div className="grow">
          <div style={{ fontSize: 22, fontWeight: 800 }}>둘러보는 중</div>
          <div className="small">로그인 없이 이 기기에만 저장돼요</div>
        </div>
        <Link href="/" className="chip sm">로그인</Link>
      </div>
      <div className="divider" />

      <section style={{ padding: '16px 0' }}>
        <div className="between" style={{ padding: '0 20px 12px' }}>
          <h2 className="h2" style={{ fontSize: 19 }}>찜 내역 <span className="muted" style={{ fontWeight: 400 }}>{state.favs.length}</span></h2>
          <Link href="/list" className="small">매물 보러가기 ›</Link>
        </div>
        {state.favs.length ? (
          <div className="hscroll">
            {state.favs.map(l => (
              <Link key={l.id} href={`/listing/${l.id}`} style={{ width: 150 }}>
                <Photo tone={l.tone} src={l.photo} label="매물 사진" style={{ height: 120 }} />
                <div className="bold" style={{ marginTop: 8 }}>{priceText(l)}</div>
                <div className="small">{l.dong} · {l.type}</div>
              </Link>
            ))}
          </div>
        ) : <p className="small" style={{ padding: '0 20px' }}>매물 상세에서 ♥를 누르면 여기에 모여요</p>}
      </section>
      <div className="divider" />

      <section className="page">
        <div className="between" style={{ marginBottom: 6 }}><h2 className="h2" style={{ fontSize: 19 }}>최근 본 내역</h2></div>
        {state.recent.length ? (
          <ul className="list-plain">
            {state.recent.slice(0, 4).map(l => (
              <li key={l.id}>
                <Link href={`/listing/${l.id}`} className="row" style={{ gap: 14 }}>
                  <Photo tone={l.tone} src={l.photo} label="사진" style={{ width: 64, height: 64, flex: 'none' }} />
                  <span><b>{priceText(l)}</b><br /><span className="small">{l.type} · {l.deal} · {l.area}㎡ · {l.floor}층</span></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="small">아직 본 매물이 없어요</p>}

        {state.mine.length > 0 && (
          <>
            <h2 className="h2" style={{ fontSize: 19, margin: '20px 0 6px' }}>내가 등록한 공간</h2>
            <ul className="list-plain">
              {state.mine.map(l => (
                <li key={l.id}><Link href={`/listing/${l.id}`} className="between"><span>{l.dong} {l.type} · {priceText(l)}</span><span>›</span></Link></li>
              ))}
            </ul>
          </>
        )}

        <Link href="/register" className="card gray row" style={{ marginTop: 18, gap: 16, padding: 18 }}>
          <span className="ph" style={{ width: 60, height: 60, background: '#fff', flex: 'none' }}>+</span>
          <span><b style={{ fontSize: 16 }}>비어 있는 공간이 있나요?</b><br /><span className="small">사진을 올리면 AI가 등록 초안을 도와드려요 →</span></span>
        </Link>
      </section>
      <div className="divider" />

      <section className="page" id="reports">
        <h2 className="h2" style={{ fontSize: 17, marginBottom: 6 }}>저장한 AI 리포트</h2>
        {state.reports.length ? (
          <ul className="list-plain">
            {state.reports.map(rp => (
              <li key={rp.id}>
                <button className="between" style={{ width: '100%', textAlign: 'left' }} onClick={() => openReport(rp)}>
                  <span><span className="badge soft">{rp.kind}</span> <b>{rp.title}</b><br /><span className="small">{rp.sub}</span></span><span>›</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="small">AI 결과 화면에서 '저장'을 누르면 여기에 모여요</p>}
        <ul className="list-plain" style={{ marginTop: 8 }}>
          <li><button className="between" style={{ width: '100%' }} onClick={() => show('시연 버전에서는 준비 중이에요')}><span>알림 설정</span><span>›</span></button></li>
          <li><button className="between" style={{ width: '100%' }} onClick={() => { if (confirmReset()) { localStorage.clear(); location.reload(); } }}><span>계정 · 설정 (시연 데이터 초기화)</span><span>›</span></button></li>
        </ul>
      </section>
      {toast}
      <TabBar />
    </main>
  );
}

function confirmReset() {
  try { return window.confirm('이 기기에 저장된 찜·등록·리포트를 모두 지울까요?'); } catch { return false; }
}
