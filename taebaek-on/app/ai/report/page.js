'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LISTINGS, NOTICES, priceText } from '@/lib/data';
import { local, session } from '@/lib/client';
import { TopBar, Photo, DemoTag, useToast } from '@/components/ui';

// 09 창업 분석 리포트 — "1순위 정답" 대신 "비교할 3가지 길"
export default function Report() {
  const router = useRouter();
  const [data, setData] = useState(undefined);
  const [idx, setIdx] = useState(0);
  const [checked, setChecked] = useState([]);
  const [toast, show] = useToast();

  useEffect(() => {
    const fromSaved = session.get('openReport', null);
    if (fromSaved) { session.set('openReport', null); setData(fromSaved); return; }
    setData(session.get('planResult', null));
  }, []);

  if (data === undefined) return <main className="app" />;
  if (!data) return (
    <main className="app"><TopBar title="창업 분석 리포트" />
      <div className="page"><p>리포트가 없어요.</p><Link href="/ai?mode=condition" className="btn btn-primary">조건 입력하러 가기</Link></div>
    </main>
  );

  const r = data.result;
  const c = data.conditions || {};
  const p = r.paths[idx] || r.paths[0];
  const wantTypes = (c.spaceTypes || []).filter(t => t !== '상관없음');
  const spaces = LISTINGS.filter(l => (!wantTypes.length || wantTypes.includes(l.type)) && (!c.dong || l.dong === c.dong)).slice(0, 4);
  const spaceList = spaces.length ? spaces : LISTINGS.slice(0, 3);

  function save() {
    const list = local.get('reports', []);
    local.set('reports', [{ id: String(Date.now()), kind: '창업 리포트', title: r.paths.map(x => x.name).join(' / '), sub: `${(c.industries || []).join('·')} · ${new Date().toLocaleDateString('ko-KR')}`, data }, ...list].slice(0, 20));
    show('마이 > 저장한 AI 리포트에 저장했어요');
  }

  return (
    <main className="app with-cta">
      <TopBar title="창업 분석 리포트" right={<button className="iconbtn" aria-label="공유" onClick={save}>⤓</button>} />
      <div className="page" style={{ paddingBottom: 8 }}>
        {data.demo && <p className="demo-banner" style={{ marginBottom: 12 }}>API 키가 설정되지 않아 시연용 예시 결과를 보여드려요.</p>}
        <p className="small">입력 조건 · {[(c.industries || []).join('/'), c.budget && `예산 ${c.budget}`, c.staff && `${c.staff} 운영`, c.dong].filter(Boolean).join(' · ')}</p>
        {c.concept && <p className="small">사진 분석 콘셉트 · {c.concept}</p>}

        <div className="card gray" style={{ marginTop: 12, padding: 20 }}>
          <div className="small">AI가 제안한 비교할 길 {idx + 1}</div>
          <div style={{ fontSize: 22, fontWeight: 800, margin: '6px 0 8px' }}>{p.name}</div>
          <div style={{ fontSize: 15, color: 'var(--ink-2)', lineHeight: 1.6 }}>{p.one_line}</div>
          <div className="hr" style={{ margin: '14px 0', background: '#d8d8d8' }} />
          <div style={{ fontSize: 14, lineHeight: 1.7 }}>
            <div><b>왜 이 길?</b> {p.why}</div>
            <div><b>어울리는 고객</b> {p.target_customer}</div>
            {p.space_needs.length > 0 && <div><b>필요한 공간</b> {p.space_needs.join(', ')}</div>}
          </div>
        </div>
        <div className="chips" style={{ marginTop: 12 }}>
          {r.paths.map((x, i) => (
            <button key={i} className={`chip ${idx === i ? 'on' : ''}`} onClick={() => { setIdx(i); setChecked([]); }}>길 {i + 1} · {x.name.length > 9 ? x.name.slice(0, 9) + '…' : x.name}</button>
          ))}
        </div>
      </div>
      <div className="divider" />

      <section className="page">
        <div className="between"><h2 className="h2">조건에 맞는 추천 공간</h2><DemoTag /></div>
        <div className="hscroll" style={{ padding: '14px 0 0' }}>
          {spaceList.map(l => (
            <Link key={l.id} href={`/listing/${l.id}`} style={{ width: 160 }}>
              <Photo tone={l.tone} label="매물 사진" style={{ height: 130 }} />
              <div className="bold" style={{ marginTop: 8 }}>{priceText(l)}</div>
              <div className="small">{l.dong} · {l.type} · {l.area}㎡</div>
            </Link>
          ))}
        </div>
      </section>
      <div className="divider" />

      <section className="page">
        <h2 className="h2">비용 항목 · 확인할 것</h2>
        <p className="sub">금액은 실제 매물 조건과 견적을 받은 뒤 채워요. AI가 금액을 추측하지 않아요.</p>
        <ul className="list-plain" style={{ marginTop: 8 }}>
          {r.cost_items.map((ci, i) => (
            <li key={i}><b>{ci.item}</b><div className="small" style={{ marginTop: 2 }}>{ci.what_to_check}</div></li>
          ))}
        </ul>
      </section>
      <div className="divider" />

      {p.resource_ideas.length > 0 && (
        <>
          <section className="page">
            <h2 className="h2" style={{ marginBottom: 12 }}>지역 자원 연계 아이디어</h2>
            <div className="stack">
              {p.resource_ideas.map((ri, i) => <div key={i} className="card">[{ri.resource}] {ri.idea}</div>)}
            </div>
          </section>
          <div className="divider" />
        </>
      )}

      <section className="page">
        <h2 className="h2">체크포인트 · 리스크</h2>
        <p className="sub">하나씩 확인하면서 체크해 보세요.</p>
        {[...p.assumptions.map(a => ({ t: a, s: '확인 전제' })), ...p.risks.map(rk => ({ t: rk.risk, s: `→ ${rk.check}` }))].map((x, i) => (
          <label key={i} className="check">
            <input type="checkbox" checked={checked.includes(i)} onChange={() => setChecked(v => v.includes(i) ? v.filter(y => y !== i) : [...v, i])} />
            <span>{x.t}<br /><span className="small">{x.s}</span></span>
          </label>
        ))}
        <Link href="/home" className="card row" style={{ marginTop: 12 }}>
          <span className="grow">받을 수 있는 지원사업: {NOTICES[0].title}</span><span>›</span>
        </Link>
      </section>
      <div className="divider" />

      <section className="page">
        <h2 className="h2">🧪 계약 전 일주일 실험</h2>
        <p className="sub">매출을 예측하는 대신, 작은 행동으로 수요를 확인해 봐요.</p>
        <ol style={{ paddingLeft: 20, lineHeight: 1.9, fontSize: 15 }}>
          {r.week_test.map((w, i) => <li key={i}>{w}</li>)}
        </ol>
        <p className="note">AI가 만든 아이디어 비교예요. 적합도 점수·손익분기 같은 수치는 근거 데이터가 연결된 뒤에 제공해요.</p>
      </section>

      <div className="fixed-cta">
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={save}>리포트 저장</button>
        <button className="btn btn-primary" style={{ flex: 1.5 }} onClick={() => { session.set('chatSeed', `"${p.name}" 아이디어로 태백에서 창업하려면 무엇부터 확인해야 할까?`); router.push('/chat'); }}>AI에게 더 물어보기</button>
      </div>
      {toast}
    </main>
  );
}
