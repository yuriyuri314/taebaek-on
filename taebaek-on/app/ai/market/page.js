'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sparkles, User, Car, Building2, Wallet, Check, RotateCcw } from 'lucide-react';
import { marketFor } from '@/lib/market';
import { callAI, saveReport, savedReports, session } from '@/lib/client';
import { downloadReportPdf } from '@/lib/pdf';
import { Shell, useToast } from '@/components/shell';
import { AiTabs, aiStyles as a } from '@/components/ai';
import s from './market.module.css';

const HOURS = ['06', '09', '12', '15', '18', '21', '24'];
const AGES = ['20대', '30대', '40대', '50대+'];

function MarketInner() {
  const router = useRouter();
  const params = useSearchParams();
  const dong = params.get('dong') || '황지동';
  const savedKey = params.get('saved');
  const m = marketFor(dong);
  const [summary, setSummary] = useState(m.summary);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [toast, show] = useToast();
  // 저장하기 = 앱 안(마이 > 저장한 리포트)에 저장 + PDF로 폰에 내려받기
  const reportRef = useRef(null);
  const [saving, setSaving] = useState(false);
  async function save() {
    setSaving(true);
    saveReport({ key: `market-${m.dong}`, type: 'market', title: `${m.dong} 상권 리포트`, sub: '상권 분석', dong: m.dong, summary, at: Date.now() });
    try {
      await downloadReportPdf(reportRef.current, `태백on_상권리포트_${m.dong}.pdf`, `상권 리포트 · 태백시 ${m.dong}`);
      show({ text: '저장했어요 · PDF도 내려받았어요', href: '/my/reports', label: '보기' });
    } catch (e) {
      show({ text: e.code === 'KAKAO' ? '앱에 저장했어요 · PDF는 다른 브라우저에서' : '앱에 저장했어요 · PDF는 실패했어요', href: '/my/reports', label: '보기' });
    }
    setSaved(true); setSaving(false);
  }

  useEffect(() => {
    let alive = true;
    // 저장한 리포트에서 열면 저장할 때의 요약을 그대로 보여줌
    const kept = savedKey && savedReports().find(r => r.key === savedKey && r.summary);
    if (kept) { setSummary(kept.summary); setSummaryLoading(false); return; }
    // 이번 접속에서 이미 받은 동네 요약은 다시 기다리지 않음
    const cached = session.get(`marketSummary:${m.dong}`, null);
    if (cached) { setSummary(cached); setSummaryLoading(false); return; }
    setSummary(m.summary); setSummaryLoading(true);
    callAI({ task: 'market', dong: m.dong, fallback: m.summary, stats: { 유동인구: m.people, 교통량: m.traffic, 거래량: m.deals, '평균임대료(만원/3.3㎡)': m.rent, '임대료_태백평균대비(%)': m.rentDiff, '유동인구_전월대비(%)': m.peopleDiff, '외지방문객비율(%)': m.outsider, 업종별_점포수: m.biz } })
      .then(r => { if (r.summary && !r.demo) session.set(`marketSummary:${m.dong}`, r.summary); if (alive && r.summary) setSummary(r.summary); })
      .catch(() => {})
      .finally(() => { if (alive) setSummaryLoading(false); });
    return () => { alive = false; };
  }, [m.dong, savedKey]);

  const maxBiz = Math.max(...m.biz.map(b => b.n));
  const second = m.ages[0];
  const donut = `conic-gradient(from 0deg, var(--p400) 0 ${m.female}%, var(--p200) ${m.female}% ${m.female + second}%, var(--g200) ${m.female + second}% 100%)`;

  return (
    <Shell active="/ai">
      <AiTabs tab="market" />
      <div className={s.col} ref={reportRef}>
        <article className={`${s.summary} fade-in`}>
          <p className={s.eyebrow}>AI 상권 분석 리포트</p>
          <h1 className={s.title}>태백시 {m.dong}</h1>
          <p className={s.meta}>반경 500m · 기준 2026.04 · 출처 공공데이터 (시연용 값)</p>
          <div className={s.ai}>
            <span><Sparkles size={14} />AI 한 줄 요약{summaryLoading && <em className={s.aiWait}>분석 중<i /><i /><i /></em>}</span>
            {summaryLoading
              ? <p className={s.aiSkel} aria-label="AI가 요약을 만드는 중"><b /><b /></p>
              : <p key={summary} className="fade-in">{summary}</p>}
          </div>
          <img className={s.mascot} src="/img/mascot-point.png" alt="" />
        </article>

        <section className={s.grid}>
          {[
            { Icon: User, t: '일 평균 유동인구', v: `${m.people.toLocaleString()}명`, d: `전월 대비 ${m.peopleDiff >= 0 ? '▲' : '▼'} ${Math.abs(m.peopleDiff)}%` },
            { Icon: Car, t: '일 평균 교통량', v: `${m.traffic.toLocaleString()}대`, d: `주요 도로 ${m.road}` },
            { Icon: Building2, t: '최근 1년 거래량', v: `${m.deals}건`, d: `상가 ${m.dealsStore} · 주택 ${m.dealsHouse}` },
            { Icon: Wallet, t: '평균 임대료', v: `${m.rent}만/3.3㎡`, d: `태백 평균 대비 ${m.rentDiff >= 0 ? '▲' : '▼'} ${Math.abs(m.rentDiff)}%` },
          ].map(({ Icon, t, v, d }) => (
            <div key={t} className={s.stat}>
              <span><Icon size={16} />{t}</span>
              <b>{v}</b>
              <small>{d}</small>
            </div>
          ))}
        </section>

        <section className={s.sec}>
          <h2 className={s.h2}>시간대별 유동인구</h2>
          <div className={s.chart}>
            {m.hourly.map((v, i) => (
              <div key={i} className={s.colBar}>
                <div className={s.barFill} style={{ height: `${v}%`, animationDelay: `${i * 60}ms` }} title={`${HOURS[i]}시`} />
                <span>{HOURS[i]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={s.sec}>
          <h2 className={s.h2}>방문자 특성</h2>
          <div className={s.visitor}>
            <div className={s.donut} style={{ background: donut }} data-pdf-donut={JSON.stringify([[m.female, '#33C2DA'], [second, '#99E1ED'], [100 - m.female - second, '#E5E8E9']])}>
              <div className={s.donutHole}>여성<br />{m.female}%</div>
            </div>
            <div className={s.ages}>
              {AGES.map((g, i) => <p key={g}><span>{g}</span><b>{m.ages[i]}%</b></p>)}
              <p className={s.outsider}>외지 방문객 비율 {m.outsider}%</p>
            </div>
          </div>
        </section>

        <section className={s.sec}>
          <h2 className={s.h2}>업종 분포 · 경쟁도</h2>
          <div className={s.biz}>
            {m.biz.map(b => (
              <div key={b.name} className={s.bizRow}>
                <span>{b.name}</span>
                <div className={s.track}><div className={s.fill} style={{ width: `${(b.n / maxBiz) * 86}%` }} /></div>
                <em>{b.n}개</em>
              </div>
            ))}
          </div>
        </section>

        <div className={a.btnRow} data-pdf-ignore>
          <button className={`${a.btnS} ${a.btnSLine} ${saved ? a.saved : ''}`} onClick={save} disabled={saving}>
            {saving ? <><span className="spinner" />PDF 만드는 중</> : <><Check size={17} />{saved ? '저장됨' : '저장하기'}</>}
          </button>
          <button className={`${a.btnS} ${a.btnSDark}`} onClick={() => router.push('/ai?tab=market')}><RotateCcw size={17} />다른 상권 분석하기</button>
        </div>
      </div>
      <div style={{ height: 24 }} />
      {toast}
    </Shell>
  );
}

// Figma: AI_상권분석_리포트 (363:1195)
export default function MarketReport() {
  return <Suspense><MarketInner /></Suspense>;
}
