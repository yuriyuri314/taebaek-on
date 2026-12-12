'use client';

import Link from 'next/link';
import { Heart, Clock, Settings, Building2, ChevronRight, ArrowUpRight, Sparkles, FileText, CalendarCheck } from 'lucide-react';
import { Shell, useToast } from '@/components/shell';
import s from './my.module.css';

// Figma: 마이 (363:1664)
export default function My() {
  const [toast, show] = useToast();
  const menu = [
    { label: '찜한 공간', Icon: Heart, href: '/my/likes' },
    { label: '최근 본 공간', Icon: Clock, href: '/my/likes?tab=recent' },
    { label: '저장한 리포트', Icon: FileText, href: '/my/reports' },
    { label: '신청·연락 내역', Icon: CalendarCheck, href: '/my/visits' },
    { label: '설정', Icon: Settings, onClick: () => show('설정은 준비 중이에요') },
    { label: '빈 공간 등록하기', Icon: Building2, href: '/register' },
  ];
  return (
    <Shell active="/my" className="gray">
      <div className={s.stack}>
        <div className={s.profile}>
          <span className={s.avatar}><img src="/img/mascot-profile.png" alt="태백이 프로필" /></span>
          <div>
            <p className={s.kicker}>태백에서 시작하는</p>
            <h1 className={s.name}>태백청년님</h1>
            <p className={s.desc}>예비 창업자 · 황지동</p>
          </div>
        </div>

        <section className={s.menu}>
          {menu.map(({ label, Icon, href, onClick }) => {
            const inner = <><span className={s.mIcon}><Icon size={22} strokeWidth={1.7} /></span><span className={s.mLabel}>{label}</span><ChevronRight size={17} className={s.mArrow} /></>;
            return href
              ? <Link key={label} href={href} className={s.mItem}>{inner}</Link>
              : <button key={label} className={s.mItem} onClick={onClick}>{inner}</button>;
          })}
        </section>

        <div className={s.bannerWrap}>
          <Link href="/ai" className={s.banner}>
            <span className={s.glow} />
            <img className={s.mascot} src="/img/mascot-my.png" alt="" />
            <span className={s.go}><ArrowUpRight size={16} /></span>
            <div className={s.bText}>
              <span className={s.bKicker}><Sparkles size={14} />AI 창업 길잡이</span>
              <h2>내 창업 준비,<br />태백이와 시작해요</h2>
            </div>
          </Link>
        </div>
      </div>
      {toast}
    </Shell>
  );
}
