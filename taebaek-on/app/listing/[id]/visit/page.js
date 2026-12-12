'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CalendarCheck, Building2, Check, Info } from 'lucide-react';
import { getListing, priceText } from '@/lib/data';
import { agentOf } from '@/lib/content';
import { findListing, saveVisit } from '@/lib/client';
import { Shell, useBack } from '@/components/shell';
import { StepTitle } from '@/components/ai';
import r from '../../../register/register.module.css';
import s from './visit.module.css';

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const TIMES = ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const KINDS = ['방문 상담', '전화 상담'];

// 내일부터 7일 (일요일은 부동산 휴무라 뺌)
function nextDays() {
  const out = [];
  const d = new Date();
  while (out.length < 7) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) out.push({ key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, m: d.getMonth() + 1, d: d.getDate(), w: DAYS[d.getDay()] });
  }
  return out;
}
const phoneFmt = (v) => {
  const n = v.replace(/[^0-9]/g, '').slice(0, 11);
  return n.length < 4 ? n : n.length < 8 ? `${n.slice(0, 3)}-${n.slice(3)}` : `${n.slice(0, 3)}-${n.slice(3, 7)}-${n.slice(7)}`;
};

// 매물 상세 > 상담·방문 신청 (희망 날짜 → 연락처 → 신청 완료 → 마이 > 신청 내역)
export default function VisitPage() {
  const { id } = useParams();
  const router = useRouter();
  const back = useBack(`/listing/${id}`);
  const [l, setL] = useState(() => getListing(id) || undefined);
  useEffect(() => { if (!l) setL(findListing(id) || null); }, [id, l]);
  const days = useMemo(nextDays, []);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setAsk(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const [kind, setKind] = useState('방문 상담');
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [memo, setMemo] = useState('');
  const [agree, setAgree] = useState(false);
  const [done, setDone] = useState(null);
  const [ask, setAsk] = useState(false);

  if (l === undefined) return <Shell active="none"><div style={{ height: 300 }} /></Shell>;
  if (!l) return <Shell active="none"><p style={{ padding: 40, textAlign: 'center' }}>매물을 찾을 수 없어요. <Link href="/list" style={{ color: 'var(--p600)' }}>리스트로</Link></p></Shell>;

  const agent = agentOf(l.id);
  const dayObj = days.find(d => d.key === day);
  const phoneOk = /^01[0-9]-\d{3,4}-\d{4}$/.test(phone);
  const missing = !day ? '희망 날짜를 골라 주세요' : !time ? '희망 시간을 골라 주세요' : !name.trim() ? '이름을 적어 주세요' : !phoneOk ? '휴대폰 번호를 정확히 적어 주세요' : !agree ? '개인정보 이용에 동의해 주세요' : '';

  function submit() {
    if (missing) return;
    setAsk(false);
    const v = { id: `V-${Date.now()}`, listingId: l.id, title: `${l.dong} ${l.sub}`, price: priceText(l), img: l.thumb || l.img, kind, date: `${dayObj.m}월 ${dayObj.d}일 (${dayObj.w})`, time, name: name.trim(), phone, memo: memo.trim(), agent: agent.name, agentPhone: agent.phone, status: 'requested', at: Date.now() };
    saveVisit(v);
    setDone(v);
    window.scrollTo({ top: 0 });
  }

  if (done) return (
    <Shell active="none" className={r.page}>
      <div className={s.done}>
        <span className={s.doneIcon}><Check size={34} strokeWidth={2.6} /></span>
        <h1>상담 신청을 완료했어요</h1>
        <span className={s.demoTag}>시연용 · 부동산에 전달되지 않음</span>
        <dl className={s.sum}>
          <div><dt>매물</dt><dd>{l.id} · {done.title}</dd></div>
          <div><dt>신청</dt><dd>{done.kind}</dd></div>
          <div><dt>희망 일시</dt><dd>{done.date} {done.time}</dd></div>
          <div><dt>연락처</dt><dd>{done.name} · {done.phone}</dd></div>
          <div><dt>문의처</dt><dd>{done.agent}<br /><span>{done.agentPhone}</span></dd></div>
        </dl>
        <p className={s.note}>시연용 앱이라 신청 내용은 이 기기에만 저장되고, 부동산에 실제로 전달되지 않아요.<br />실제 서비스에서는 담당 부동산이 확인 후 연락드려요.</p>
        <div className={s.doneBtns}>
          <button className="btn btn-dark" onClick={() => router.replace('/my/visits')}>신청 내역 보기</button>
          <button className={`btn ${s.ghost}`} onClick={() => router.replace(`/listing/${l.id}`)}>매물로 돌아가기</button>
        </div>
      </div>
    </Shell>
  );

  return (
    <Shell active="none" className={r.page}>
      <div className={r.subHead}>
        <button className={r.backBtn} onClick={back} aria-label="뒤로"><ArrowLeft size={20} /></button>
        <div className={r.subText}><h1>상담·방문 신청</h1><p>{l.id} · {l.dong} {l.sub} · {priceText(l)}</p></div>
      </div>
      <div className={r.col}>
        <div className={s.agentBox}>
          <span className={s.agentIcon}><Building2 size={20} strokeWidth={1.7} /></span>
          <div><strong>{agent.name}</strong><span>태백 지역 부동산 문의처</span></div>
        </div>
        <p className={s.notice}><Info size={15} /><span><b>시연용 신청이에요.</b> 신청 내용은 이 기기에만 저장되고 부동산에 실제로 전달되지 않아요. 실제 서비스에서는 담당 부동산에 전달돼요.</span></p>

        <section className={r.sec}>
          <StepTitle n={1}>희망 날짜와 시간을 골라 주세요</StepTitle>
          <div className={r.chips}>{KINDS.map(k => <button key={k} type="button" className={`${r.chip} ${kind === k ? r.chipOn : ''}`} aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>)}</div>
          <p className={r.label}>날짜 <em>*</em></p>
          <div className={s.days}>
            {days.map(d => (
              <button key={d.key} type="button" className={`${s.day} ${day === d.key ? s.dayOn : ''} ${d.w === '토' ? s.sat : ''}`} aria-pressed={day === d.key} onClick={() => setDay(d.key)}>
                <span>{d.w}</span><strong>{d.d}</strong><em>{d.m}월</em>
              </button>
            ))}
          </div>
          <p className={r.label}>시간 <em>*</em></p>
          <div className={r.chips}>{TIMES.map(t => <button key={t} type="button" className={`${r.chip} ${time === t ? r.chipOn : ''}`} aria-pressed={time === t} onClick={() => setTime(t)}>{t}</button>)}</div>
          <p className={r.help}>일요일은 부동산 휴무예요</p>
        </section>

        <section className={r.sec}>
          <StepTitle n={2}>연락처를 적어 주세요</StepTitle>
          <label className={s.field}><span>이름 <em>*</em></span><input value={name} maxLength={20} onChange={e => setName(e.target.value)} placeholder="홍길동" autoComplete="name" /></label>
          <label className={s.field}><span>휴대폰 번호 <em>*</em></span><input value={phone} inputMode="numeric" onChange={e => setPhone(phoneFmt(e.target.value))} placeholder="010-0000-0000" autoComplete="tel" /></label>
          <label className={s.field}><span>문의 내용 (선택)</span><textarea value={memo} maxLength={200} rows={3} onChange={e => setMemo(e.target.value)} placeholder="예) 주방 설비가 남아 있는지 궁금해요" /></label>
          <button type="button" className={`${s.agree} ${agree ? s.agreeOn : ''}`} aria-pressed={agree} onClick={() => setAgree(!agree)}>
            <span className={s.box}>{agree && <Check size={14} strokeWidth={3} />}</span>
            상담을 위해 이름·연락처를 담당 부동산에 전달하는 데 동의해요 (필수)
          </button>
        </section>

        <div className={r.submit}>
          {missing && (day || time || name || phone) ? <p className={s.hint}>{missing}</p> : null}
          <button className="btn btn-ai" disabled={!!missing} onClick={() => setAsk(true)}><CalendarCheck size={19} />신청하기</button>
        </div>
      </div>
      {ask && (
        <div className={s.dim} onClick={() => setAsk(false)} role="presentation">
          <div className={s.dialog} role="dialog" aria-modal="true" aria-labelledby="vc-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="vc-title">시연용 신청이에요</h3>
            <p>신청 내용은 이 기기의 ‘마이 &gt; 신청·연락 내역’에만 저장되고, {agent.name}에 <b>실제로 전달되지 않아요.</b></p>
            <p className={s.dialogSub}>실제 서비스에서는 담당 부동산에 신청이 전달되고, 확인 후 연락을 받게 돼요.</p>
            <div className={s.dialogBtns}>
              <button className={s.dBtnLine} onClick={() => setAsk(false)} autoFocus>취소</button>
              <button className={s.dBtnDark} onClick={submit}>시연용으로 신청</button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
