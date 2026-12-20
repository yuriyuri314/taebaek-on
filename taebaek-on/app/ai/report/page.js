'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Target, Wallet, TrendingUp, ChartColumn, Lightbulb, ClipboardList, Check, RotateCcw, MapPin, ChevronRight } from 'lucide-react';
import { LISTINGS, priceText } from '@/lib/data';
import { NOTICES } from '@/lib/content';
import { callAI, session, saveReport } from '@/lib/client';
import { downloadReportPdf } from '@/lib/pdf';
import { Shell, useDragScroll, useToast } from '@/components/shell';
import { AiTabs, aiStyles as a } from '@/components/ai';
import s from './report.module.css';

// 관심 분야 → 추천 공간 (건물용도) 매칭
const FIELD_USE = { 요식: '근린생활시설', 뷰티: '근린생활시설', 패션: '판매시설', 일반사무: '업무시설', 의료건강: '근린생활시설', 제조업: '근린생활시설', 숙박: '숙박시설', 유통: '판매시설', 교육: '근린생활시설', 건설: '업무시설' };

// Figma: AI_창업설계_리포트 (363:982)
export default function Report() {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, show] = useToast();
  const [data, setData] = useState(undefined);
  const carousel = useDragScroll(1, data ? 'ready' : null);
  const reportRef = useRef(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => setData(session.get('planResult', null)), []);

  if (data === undefined) return <Shell active="/ai"><AiTabs tab="plan" /></Shell>;
  if (!data) return (
    <Shell active="/ai"><AiTabs tab="plan" />
      <p className={s.empty}>아직 만든 리포트가 없어요.<br /><Link href="/ai">창업 설계하러 가기 →</Link></p>
    </Shell>
  );

  const r = data.result;
  const uses = (data.conditions.categories || []).map(c => FIELD_USE[c]);
  const matched = LISTINGS.filter(l => uses.includes(l.use));
  const spaces = [...matched, ...LISTINGS.filter(l => !matched.includes(l))].slice(0, 5);
  const maxCost = Math.max(...r.cost_items.map(c => c.amount), 1);
  // 리포트에서 고른 첫 분야 → 지도 필터 이름 (AI 화면은 '의료건강', 지도 필터는 '의료·건강')
  const firstCat = (data.conditions.categories || [])[0];
  const mapCat = firstCat === '의료건강' ? '의료·건강' : firstCat;

  async function again() {
    setLoading(true);
    try {
      const res = await callAI({ task: 'plan', conditions: data.conditions });
      const next = { ...data, result: res.result, demo: res.demo, fallback: !!res.fallback, at: Date.now() };
      session.set('planResult', next); setData(next); setSaved(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      show(res.fallback ? '아직 AI가 붐벼요. 잠시 후 다시 시도해 주세요' : '새로운 리포트를 받았어요');
    } catch (e) { show(e.message); }
    setLoading(false);
  }
  // 저장하기 = 앱 안(마이 > 저장한 리포트)에 저장 + PDF로 폰에 내려받기
  async function save() {
    setSaving(true);
    saveReport({ key: `plan-${data.at || r.title}`, type: 'plan', title: r.title, sub: (data.conditions.categories || []).join('·') || '창업 리포트', at: Date.now(), data });
    try {
      await downloadReportPdf(reportRef.current, `태백on_창업리포트_${r.title}.pdf`, `창업 리포트 · ${r.title}`);
      show({ text: '저장했어요 · PDF도 내려받았어요', href: '/my/reports', label: '보기' });
    } catch (e) {
      show({ text: e.code === 'KAKAO' ? '앱에 저장했어요 · PDF는 다른 브라우저에서' : '앱에 저장했어요 · PDF는 실패했어요', href: '/my/reports', label: '보기' });
    }
    setSaved(true); setSaving(false);
  }

  return (
    <Shell active="/ai">
      <AiTabs tab="plan" />
      <div className={s.col} ref={reportRef}>
        {data.demo && (data.fallback
          ? <div className={`demo-banner ${s.busy}`} style={{ margin: '0 14px -16px' }}>
              <span>지금 AI 사용량이 많아 <b>업종별 예시 리포트</b>를 보여드려요. 잠시 후 다시 시도하면 맞춤 리포트를 받을 수 있어요.</span>
              <button onClick={again} disabled={loading} data-pdf-ignore>{loading ? <span className="spinner" /> : <RotateCcw size={14} />}다시 시도</button>
            </div>
          : <p className="demo-banner" style={{ margin: '0 14px -16px' }}>API 키가 설정되지 않아 시연용 예시 결과를 보여드려요.</p>)}

        <article className={`${s.summary} fade-in`} key={data.at}>
          <p className={s.eyebrow}>AI 추천 업종</p>
          <h1 className={s.title}>{r.title}</h1>
          <p className={s.subtitle}>{r.subtitle}</p>
          <div className={s.stats}>
            <div><span><Target size={14} />적합도</span><b>{r.fit}%</b></div>
            <div><span><Wallet size={14} />예상 초기 비용</span><b>{r.initial_cost.toLocaleString()}만원</b></div>
            <div><span><TrendingUp size={14} />예상 월 매출</span><b>{r.monthly_sales.toLocaleString()}만원</b></div>
          </div>
          <img className={s.mascot} src="/img/mascot-point.png" alt="" />
        </article>
        <p className={s.note}>수치는 입력한 조건을 바탕으로 한 AI 추정치로, 실제와 다를 수 있어요.</p>

        <section>
          <div className={s.secHead}>
            <p className={s.eyebrow2}>SPACE MATCH</p>
            <h2 className={s.h2}>조건에 맞는 추천 공간</h2>
          </div>
          <div className="carousel" ref={carousel} style={{ paddingTop: 16, paddingLeft: 16 }}>
            {spaces.map(l => (
              <Link key={l.id} href={`/listing/${l.id}?from=list`} className={s.space}>
                <img src={`/img/${l.thumb || l.img}.jpg`} alt="" />
                <div><h3>{l.place} {l.floor <= 0 ? '지하' : `${l.floor}층`} {l.use === '업무시설' ? '사무실' : '점포'}</h3><p>{priceText(l)}</p></div>
              </Link>
            ))}
          </div>
          {/* 리포트 → 실제 매물 찾기 (홈 분야 버튼과 같은 필터로 지도 이동) */}
          {mapCat && (
            <Link href={`/map?cat=${encodeURIComponent(mapCat)}`} className={s.moreLink} data-pdf-ignore>
              <MapPin size={16} />‘{mapCat}’ 조건으로 매물 전체 보기<ChevronRight size={16} />
            </Link>
          )}
        </section>

        <section className={s.cost}>
          <h2 className={s.h2i}><ChartColumn size={20} />예상 비용 구성</h2>
          <div className={s.bars}>
            {r.cost_items.map(c => (
              <div key={c.item}>
                <div className={s.barHead}><span>{c.item}</span><b>{c.amount.toLocaleString()}만원</b></div>
                <div className={s.track}><div className={s.fill} style={{ width: `${(c.amount / maxCost) * 78}%` }} /></div>
              </div>
            ))}
          </div>
        </section>

        <section className={s.listSec}>
          <h2 className={s.h2i}><Lightbulb size={20} />지역자원 연계 아이디어</h2>
          <ul className={s.box}>{r.resource_ideas.map(x => <li key={x}>{x}</li>)}</ul>
        </section>

        <section className={s.listSec}>
          <h2 className={s.h2i}><ClipboardList size={20} />관련 지원사업</h2>
          <ul className={s.box}>
            <li><Link href="/home/notice/n1">{NOTICES[0].title}</Link></li>
            <li><Link href="/home/notice/n2">황지동 빈 점포 청년상인 입점 지원</Link></li>
          </ul>
        </section>

        <div className={a.btnRow} data-pdf-ignore>
          <button className={`${a.btnS} ${a.btnSLine} ${saved ? a.saved : ''}`} onClick={save} disabled={saving}>{saving ? <><span className="spinner" />PDF 만드는 중</> : <><Check size={17} />{saved ? '저장됨' : '저장하기'}</>}</button>
          <button className={`${a.btnS} ${a.btnSDark}`} onClick={again} disabled={loading}>
            {loading ? <span className="spinner" /> : <RotateCcw size={17} />}다시 추천받기
          </button>
        </div>
      </div>
      <div style={{ height: 24 }} />
      {toast}
    </Shell>
  );
}
