'use client';

import { useParams } from 'next/navigation';
import { X } from 'lucide-react';
import { NOTICES } from '@/lib/content';
import { Shell, useBack } from '@/components/shell';
import { NotFound } from '@/components/notfound';
import s from '../../detail.module.css';

// Figma: 메인_공고상세 (363:356) — X 버튼이 뒤로가기
export default function NoticeDetail() {
  const { id } = useParams();
  const back = useBack('/home');
  const n = NOTICES.find(x => x.id === id);
  if (!n) return (
    <Shell active="none">
      <NotFound title="공고를 찾을 수 없어요" sub="마감되었거나 주소가 잘못된 공고예요." />
    </Shell>
  );
  return (
    <Shell header={false} active="none">
      <div className={s.hero}>
        <img src={`/img/${n.hero || n.img}.png`} alt="" />
        <span className={s.heroShade} />
        <button className={s.close} onClick={back} aria-label="공고 상세 닫기"><X size={20} /></button>
      </div>
      <div className={s.body}>
        <div className={s.head}>
          <p className={s.kicker}>{n.kicker || `${n.tag} · ${n.place}`}</p>
          <h1 className={s.title}>{n.title}</h1>
        </div>
        {n.lead ? (
          <>
            <p className={s.lead}>{n.lead}</p>
            <div className={s.paras}>{n.body.map((p, i) => <p key={i}>{p}</p>)}</div>
            <div className={s.summary}>
              <h2>{n.summaryTitle || '한눈에 보는 지원 내용'}</h2>
              <ul>{n.summary.map(x => <li key={x}>{x}</li>)}</ul>
            </div>
          </>
        ) : (
          <div className={s.paras}>
            <p>기간: {n.date}<br />장소: {n.place}</p>
            <p>상세 공고 내용은 준비 중이에요.</p>
          </div>
        )}
        <p className={s.disclaimer}>본 화면의 공고 내용은 서비스 시연을 위해 구성한 예시입니다. 실제 신청 일정과 지원 조건은 태백시 공식 공고를 확인해 주세요.</p>
      </div>
    </Shell>
  );
}
