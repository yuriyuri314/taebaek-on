'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, CalendarCheck, Phone, MessageSquare, ChevronRight } from 'lucide-react';
import { visits, cancelVisit, contacts } from '@/lib/client';
import { Shell, useBack } from '@/components/shell';
import s from '../my.module.css';

const fmt = (t) => { const d = new Date(t); return `${d.getMonth() + 1}. ${d.getDate()}. ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

// 마이 > 신청 내역 (상담·방문 신청 / 전화·문자로 연락한 매물)
function VisitsInner() {
  const tab = useSearchParams().get('tab') === 'contact' ? 'contact' : 'visit';
  const router = useRouter();
  const back = useBack('/my');
  const [v, setV] = useState(null);
  const [c, setC] = useState(null);
  useEffect(() => { setV(visits()); setC(contacts()); }, []);
  const go = (t) => router.replace(t === 'contact' ? '/my/visits?tab=contact' : '/my/visits');

  return (
    <Shell active="none">
      <div className={s.subHead}>
        <button className={s.backBtn} onClick={back} aria-label="뒤로"><ArrowLeft size={20} /></button>
        <div><h1>신청·연락 내역</h1><p>이 기기에서 신청하거나 연결한 매물</p></div>
      </div>
      <div className={s.tabs} role="tablist">
        <button role="tab" aria-selected={tab === 'visit'} className={tab === 'visit' ? s.tabOn : ''} onClick={() => go('visit')}>상담 신청 {v ? v.length : ''}</button>
        <button role="tab" aria-selected={tab === 'contact'} className={tab === 'contact' ? s.tabOn : ''} onClick={() => go('contact')}>연결한 매물 {c ? c.length : ''}</button>
      </div>
      <div className={s.likeList}>
        {tab === 'visit' && (v || []).map(x => (
          <div key={x.id} className={s.rCard}>
            <Link href={`/listing/${x.listingId}`} className={s.rMain}>
              <span className={s.rIcon}><CalendarCheck size={20} /></span>
              <span className={s.rText}>
                <span className={s.rTag}>{x.kind} · {x.status === 'canceled' ? <b className={s.canceled}>취소함</b> : '신청 완료'}</span>
                <strong>{x.date} {x.time}</strong>
                <span className={s.rSub}>{x.title} · {x.agent}</span>
              </span>
              <ChevronRight size={17} className={s.mArrow} />
            </Link>
            {x.status !== 'canceled' && <button className={s.rCancel} onClick={() => { cancelVisit(x.id); setV(visits()); }}>취소</button>}
          </div>
        ))}
        {tab === 'visit' && v && !v.length && <p className={s.empty}>아직 상담 신청한 매물이 없어요.<br />매물 상세에서 ‘상담·방문 신청’을 눌러 보세요.<br /><Link href="/list">매물 보러 가기 →</Link></p>}

        {tab === 'contact' && c && c.length > 0 && <p className={s.listNote}>확인창에서 전화·문자 앱으로 연결한 기록이에요. 실제 통화·전송 여부와는 관계없어요.</p>}
        {tab === 'contact' && (c || []).map(x => (
          <Link key={x.at} href={`/listing/${x.listingId}`} className={`${s.rCard} ${s.rMain}`}>
            <span className={s.rIcon}>{x.kind === 'tel' ? <Phone size={19} /> : <MessageSquare size={19} />}</span>
            <span className={s.rText}>
              <span className={s.rTag}>{x.kind === 'tel' ? '전화' : '문자'} · {fmt(x.at)}</span>
              <strong>{x.title}</strong>
              <span className={s.rSub}>{x.price ? `${x.price} · ` : ''}{x.agent}</span>
            </span>
            <ChevronRight size={17} className={s.mArrow} />
          </Link>
        ))}
        {tab === 'contact' && c && !c.length && <p className={s.empty}>아직 연결한 매물이 없어요.<br />매물 상세에서 전화·문자로 연결하면 여기에 남아요.</p>}
      </div>
    </Shell>
  );
}

export default function Visits() {
  return <Suspense fallback={null}><VisitsInner /></Suspense>;
}
