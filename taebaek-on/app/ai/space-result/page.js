'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { local, session } from '@/lib/client';
import { TopBar, Photo, useToast } from '@/components/ui';

const CONF = { high: '사진에서 확인', medium: '사진에서 추정', low: '추정 · 확인 필요' };

// 15 (신규) AI 공간 재해석 결과
export default function SpaceResult() {
  const router = useRouter();
  const [data, setData] = useState(undefined);
  const [pick, setPick] = useState(0);
  const [done, setDone] = useState([]);
  const [toast, show] = useToast();

  useEffect(() => setData(session.get('spaceResult', null)), []);

  if (data === undefined) return <main className="app" />;
  if (!data) return (
    <main className="app"><TopBar title="AI 공간 살펴보기" />
      <div className="page"><p>분석 결과가 없어요.</p><Link href="/ai?mode=photo" className="btn btn-primary">사진 올리러 가기</Link></div>
    </main>
  );

  const r = data.result;
  const letters = ['A', 'B', 'C'];
  const chosen = r.scenarios[pick];

  async function copyQuestions() {
    const text = r.owner_questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
    try { await navigator.clipboard.writeText(text); show('문의 질문을 복사했어요'); } catch { show('복사하지 못했어요'); }
  }

  function save() {
    const list = local.get('reports', []);
    const item = { id: String(Date.now()), kind: '공간 살펴보기', title: chosen?.name || 'AI 공간 살펴보기', sub: `${data.purpose} · ${new Date().toLocaleDateString('ko-KR')}`, data: { ...data, photos: [] } };
    local.set('reports', [item, ...list].slice(0, 20));
    show('마이 > 저장한 AI 리포트에 저장했어요');
  }

  return (
    <main className="app with-cta">
      <TopBar title="AI 공간 살펴보기" right={<button className="iconbtn" aria-label="저장" onClick={save}>⤓</button>} />

      {data.photos?.length ? (
        <div className="hscroll" style={{ padding: '16px 20px 0' }}>
          {data.photos.map(p => (
            <div key={p.label} style={{ width: data.photos.length === 1 ? '100%' : '78%', position: 'relative' }}>
              <Photo src={p.dataUrl} label={p.label} style={{ height: 200, border: 'none' }} />
              <span className="badge" style={{ position: 'absolute', left: 10, bottom: 10 }}>{p.label}</span>
            </div>
          ))}
        </div>
      ) : null}

      <div className="page">
        {data.demo && <p className="demo-banner" style={{ marginBottom: 14 }}>API 키가 설정되지 않아 시연용 예시 결과를 보여드려요. 실제 사진 분석은 배포 후 키를 넣으면 작동해요.</p>}
        <span className="badge outline">희망 활용 · {data.purpose}</span>
        <h1 className="h1" style={{ marginTop: 10 }}>{r.space_character || '이 공간을 살펴봤어요'}</h1>

        {/* 1. 사진에서 본 단서 */}
        <div className="sec-title"><span className="num">1</span><h2 className="h2">사진에서 본 단서</h2></div>
        <div className="card" style={{ padding: '4px 16px' }}>
          {r.observations.map((o, i) => (
            <div key={i} className="obs">
              <span style={{ fontSize: 18 }}>👀</span>
              <div className="grow">
                <div>{o.text}</div>
                <div className="row wrap" style={{ marginTop: 6, gap: 6 }}>
                  {o.evidence && <span className="badge soft">{o.evidence} 사진</span>}
                  <span className={`badge ${o.confidence === 'high' ? '' : 'outline'}`}>{CONF[o.confidence]}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card gray" style={{ marginTop: 12 }}>
          <b>❓ 아직 모르는 것</b>
          <div className="taglist">{r.unknowns.map((u, i) => <span key={i} style={{ background: '#fff' }}>{u}</span>)}</div>
          <p className="small" style={{ marginTop: 8 }}>사진만으로는 판단할 수 없어요. 아래 3번에서 확인해요.</p>
        </div>

        {/* 2. 두 번째 삶 */}
        <div className="sec-title"><span className="num">2</span><h2 className="h2">이 공간의 두 번째 삶</h2></div>
        <div className="stack">
          {r.scenarios.map((s, i) => (
            <button key={i} className={`scen ${pick === i ? 'on' : ''}`} style={{ textAlign: 'left', width: '100%' }} onClick={() => setPick(i)}>
              <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                <span className="letter">{letters[i]}</span>
                <div className="grow">
                  <div className="h3" style={{ fontSize: 16 }}>{s.name}</div>
                  <div className="small" style={{ color: 'var(--ink-2)', marginTop: 2 }}>{s.one_line}</div>
                </div>
                <span style={{ fontSize: 18 }}>{pick === i ? '●' : '○'}</span>
              </div>
              {pick === i && (
                <div style={{ marginTop: 12, fontSize: 14, lineHeight: 1.6 }}>
                  <div><b>공간 단서</b> · {s.fit_reason}</div>
                  <div><b>어울리는 고객</b> · {s.target_customer}</div>
                  {s.minimum_changes.length > 0 && <div className="taglist">{s.minimum_changes.map((m, j) => <span key={j}>🔧 {m}</span>)}</div>}
                  {s.assumptions.length > 0 && <div className="taglist">{s.assumptions.map((a, j) => <span key={j}>☑️ 확인 전제: {a}</span>)}</div>}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* 3. 직접 확인할 것 */}
        <div className="sec-title"><span className="num">3</span><h2 className="h2">직접 확인할 것</h2></div>
        <div className="card">
          <b>📸 현장 미션 · 추가로 찍을 사진</b>
          {r.photo_missions.map((m, i) => (
            <label key={i} className="check">
              <input type="checkbox" checked={done.includes(i)} onChange={() => setDone(d => d.includes(i) ? d.filter(x => x !== i) : [...d, i])} />
              <span><b>{m.title}</b><br /><span className="small">{m.reason}</span></span>
            </label>
          ))}
          <p className="small">미션 {done.length}/{r.photo_missions.length} 완료 · 새 사진을 찍었다면 다시 분석해 보세요</p>
        </div>
        <div className="card" style={{ marginTop: 12 }}>
          <div className="between"><b>🔍 중개사·건물주에게 물어볼 질문</b><button className="small" onClick={copyQuestions}>복사</button></div>
          <ul className="list-plain">{r.owner_questions.map((q, i) => <li key={i}>Q{i + 1}. {q}</li>)}</ul>
        </div>

        <p className="note" style={{ marginTop: 16 }}>AI가 사진을 보고 만든 제안이에요. 면적·가격·허가·안전 상태는 판정하지 않았어요. 실제 조건은 중개사·관할 기관에 확인하세요.</p>
        <button className="btn btn-outline" style={{ marginTop: 12 }} onClick={() => router.push(`/ai?mode=photo${data.listingId ? `&listing=${data.listingId}` : ''}`)}>사진 바꿔서 다시 분석하기</button>
      </div>

      <div className="fixed-cta">
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={copyQuestions}>문의 질문 복사</button>
        <button className="btn btn-primary" style={{ flex: 1.6 }} onClick={() => router.push(`/ai?mode=condition&concept=${encodeURIComponent(chosen?.name || '')}`)}>
          {letters[pick]} 콘셉트로 창업 설계 →
        </button>
      </div>
      {toast}
    </main>
  );
}
