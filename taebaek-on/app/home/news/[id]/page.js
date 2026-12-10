'use client';

import { useParams } from 'next/navigation';
import { X } from 'lucide-react';
import { NEWS } from '@/lib/content';
import { Shell, useBack } from '@/components/shell';
import { NotFound } from '@/components/notfound';
import s from '../../detail.module.css';

// Figma: 메인_우리동네상세 (363:400)
export default function NewsDetail() {
  const { id } = useParams();
  const back = useBack('/home');
  const n = NEWS.find(x => x.id === id);
  if (!n) return (
    <Shell active="none">
      <NotFound title="소식을 찾을 수 없어요" sub="지난 소식이거나 주소가 잘못됐어요." />
    </Shell>
  );
  return (
    <Shell header={false} active="none">
      <div className={s.newsHero}>
        <img src={`/img/${n.img}.png`} alt="" />
        <span className={s.newsShade} />
        <button className={s.close} onClick={back} aria-label="소식 상세 닫기"><X size={20} /></button>
        <div className={s.newsHeroText}>
          <h1>{n.title}</h1>
          <p>{n.sub}</p>
        </div>
      </div>
      <div className={s.body}>
        <div className={s.newsParas}>
          {(n.body || ['상세 소식은 준비 중이에요.']).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <p className={s.newsFoot}>{n.footer || '태백시 청년 창업지원 및 공간 매칭 서비스 · 동네 소식'}</p>
      </div>
    </Shell>
  );
}
