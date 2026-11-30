'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MARKET } from '@/lib/data';
import { session } from '@/lib/client';
import { TopBar } from '@/components/ui';

const HOURS = ['06', '09', '12', '15', '18', '21', '24'];

function summary(m) {
  const peak = HOURS[m.hourly.indexOf(Math.max(...m.hourly))];
  const weekendUp = m.weekend.reduce((a, b) => a + b, 0) > m.hourly.reduce((a, b) => a + b, 0);
  const craft = m.biz['공방·체험'];
  return `평일 ${peak}시 무렵 유동인구가 가장 많고, ${weekendUp ? '주말 유동인구가 평일보다 많은' : '평일 중심의'} 상권이에요. 공방·체험 업종은 ${craft}곳으로 카페(${m.biz['카페']}곳)보다 적어요.`;
}

function MarketInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const dong = sp.get('dong') || '황지동';
  const radius = sp.get('r') || '500m';
  const m = MARKET[dong];
  const [weekend, setWeekend] = useState(false);

  if (!m) return (
    <main className="app"><TopBar title="상권 분석 리포트" />
      <div className="page">
        <h1 className="h1">태백시 {dong}</h1>
        <p className="note" style={{ marginTop: 14 }}>이 동네는 아직 상권 데이터가 연결되지 않았어요. 데이터가 없을 때 AI가 숫자를 만들어 내지 않아요.</p>
        <p className="sub">시연용 데이터가 있는 동네: {Object.keys(MARKET).join(', ')}</p>
        <Link href="/ai?tab=market" className="btn btn-outline" style={{ marginTop: 16 }}>다른 동네 선택</Link>
      </div>
    </main>
  );

  const hours = weekend ? m.weekend : m.hourly;
  const maxH = Math.max(...m.weekend, ...m.hourly);
  const maxBiz = Math.max(...Object.values(m.biz));

  return (
    <main className="app with-cta">
      <TopBar title="상권 분석 리포트" />
      <div className="page">
        <h1 className="h1" style={{ fontSize: 26 }}>태백시 {dong}</h1>
        <p className="small" style={{ marginTop: 6 }}>반경 {radius} · 기준 [YYYY.MM] · 출처 [공공데이터 연결 예정]</p>
        <p className="demo-banner" style={{ marginTop: 10 }}>아래 수치는 화면 시연용 예시 값이에요. 실제 공공데이터를 연결하면 출처·기준일과 함께 바뀌어요.</p>

        <div className="card gray" style={{ marginTop: 14 }}>
          <b>요약 한 줄</b> <span className="small">(아래 수치로 계산)</span>
          <p style={{ margin: '6px 0 0', lineHeight: 1.6 }}>{summary(m)}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
          {[
            ['일 평균 유동인구', `${m.people.toLocaleString()}명`, `전월 대비 ${m.peopleDiff >= 0 ? '▲' : '▼'}${Math.abs(m.peopleDiff)}%`],
            ['일 평균 교통량', `${m.traffic.toLocaleString()}대`, `주요 도로 ${m.road}`],
            ['최근 1년 거래량', `${m.deals}건`, `상가 ${m.dealsStore} · 주택 ${m.dealsHouse}`],
            ['평균 임대료', `${m.rentPer33}만/3.3㎡`, `태백 평균 대비 ${m.rentDiff >= 0 ? '▲' : '▼'}${Math.abs(m.rentDiff)}%`],
          ].map(([t, v, s]) => (
            <div key={t} className="card">
              <div className="small">{t}</div>
              <div style={{ fontSize: 22, fontWeight: 800, margin: '6px 0' }}>{v}</div>
              <div className="small">{s}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="divider" />

      <section className="page">
        <h2 className="h2">시간대별 유동인구</h2>
        <div className="chips" style={{ margin: '12px 0 16px' }}>
          <button className={`chip sm ${!weekend ? 'on' : ''}`} onClick={() => setWeekend(false)}>평일</button>
          <button className={`chip sm ${weekend ? 'on' : ''}`} onClick={() => setWeekend(true)}>주말</button>
        </div>
        <div className="bars-v">
          {hours.map((h, i) => (
            <div key={i} className="col"><div style={{ height: `${(h / maxH) * 100}%` }} /><span>{HOURS[i]}</span></div>
          ))}
        </div>
        <Link href={`/ai?mode=condition`} className="card row" style={{ marginTop: 16 }}>
          <span className="grow">💡 이 시간대에 무엇을 열면 좋을지 AI와 창업 설계하기</span><span>›</span>
        </Link>
      </section>
      <div className="divider" />

      <section className="page">
        <h2 className="h2" style={{ marginBottom: 14 }}>방문자 특성</h2>
        {Object.entries(m.ages).map(([k, v]) => (
          <div key={k} className="row" style={{ marginBottom: 8 }}>
            <span style={{ width: 56, fontSize: 14 }}>{k}</span>
            <div className="grow"><div className="bar" style={{ width: `${v * 1.6}%`, background: '#888' }} /></div>
            <span className="small" style={{ width: 40, textAlign: 'right' }}>{v}%</span>
          </div>
        ))}
        <p className="small">외지 방문객 비율 {m.outsider}%</p>
      </section>
      <div className="divider" />

      <section className="page">
        <h2 className="h2" style={{ marginBottom: 14 }}>업종 분포 · 경쟁도</h2>
        {Object.entries(m.biz).map(([k, v]) => (
          <div key={k} className="row" style={{ marginBottom: 10 }}>
            <span style={{ width: 70, fontSize: 14 }}>{k}</span>
            <div className="grow"><div className="bar" style={{ width: `${Math.max(6, (v / maxBiz) * 100)}%` }} /></div>
            <span className="small" style={{ width: 40, textAlign: 'right' }}>{v}개</span>
          </div>
        ))}
      </section>
      <div className="divider" />

      <section className="page">
        <h2 className="h2">임대료 추이 (등록 매물 데이터 기반)</h2>
        <div className="ph" style={{ height: 160, marginTop: 14 }}>등록 매물이 쌓이면 최근 12개월 평균 임대료 그래프가 표시돼요</div>
      </section>

      <div className="fixed-cta">
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => router.push(`/list?dong=${encodeURIComponent(dong)}`)}>이 동네 매물 보기</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { session.set('chatSeed', `${dong} 상권에서 1인 창업을 한다면 어떤 점을 먼저 확인해야 할까?`); router.push('/chat'); }}>AI에게 더 물어보기</button>
      </div>
    </main>
  );
}

// 11 상권 분석 리포트
export default function MarketReport() {
  return <Suspense><MarketInner /></Suspense>;
}
