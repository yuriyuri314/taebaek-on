'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, FileText, ChartColumn, Trash2, ChevronRight } from 'lucide-react';
import { savedReports, removeReport, session } from '@/lib/client';
import { Shell, useBack } from '@/components/shell';
import s from '../my.module.css';

const fmt = (t) => { const d = new Date(t); return `${d.getMonth() + 1}. ${d.getDate()}. ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

// 마이 > 저장한 리포트 (이 기기에 저장된 창업·상권 리포트)
export default function SavedReports() {
  const back = useBack('/my');
  const router = useRouter();
  const [list, setList] = useState(null);
  useEffect(() => setList(savedReports()), []);

  function open(r) {
    if (r.type === 'plan') { session.set('planResult', r.data); router.push('/ai/report'); }
    else router.push(`/ai/market?dong=${encodeURIComponent(r.dong)}&saved=${encodeURIComponent(r.key)}`);
  }
  function del(key) { removeReport(key); setList(savedReports()); }

  return (
    <Shell active="none">
      <div className={s.subHead}>
        <button className={s.backBtn} onClick={back} aria-label="뒤로"><ArrowLeft size={20} /></button>
        <div>
          <h1>저장한 리포트</h1>
          <p>{list ? `이 기기에 저장한 리포트 ${list.length}개` : ' '}</p>
        </div>
      </div>
      <div className={s.likeList}>
        {(list || []).map(r => (
          <div key={r.key} className={s.rCard}>
            <button className={s.rMain} onClick={() => open(r)}>
              <span className={`${s.rIcon} ${r.type === 'market' ? s.rIconM : ''}`}>{r.type === 'plan' ? <FileText size={20} /> : <ChartColumn size={20} />}</span>
              <span className={s.rText}>
                <span className={s.rTag}>{r.type === 'plan' ? '창업 리포트' : '상권 리포트'} · {fmt(r.at)}</span>
                <strong>{r.title}</strong>
                <span className={s.rSub}>{r.sub}</span>
              </span>
              <ChevronRight size={17} className={s.mArrow} />
            </button>
            <button className={s.rDel} onClick={() => del(r.key)} aria-label={`${r.title} 삭제`}><Trash2 size={16} /></button>
          </div>
        ))}
        {list && !list.length && (
          <p className={s.empty}>아직 저장한 리포트가 없어요.<br />AI 리포트에서 ‘저장하기’를 누르면 여기에 모여요.<br /><Link href="/ai">AI 창업 설계하러 가기 →</Link></p>
        )}
      </div>
    </Shell>
  );
}
