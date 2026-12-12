'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, ChevronRight, Info } from 'lucide-react';
import { local } from '@/lib/client';
import { Shell, useBack } from '@/components/shell';
import s from '../my.module.css';

// 마이 > 설정
export default function Settings() {
  const back = useBack('/my');
  const router = useRouter();
  // 소개 화면을 다시 보이게 하고 홈으로 이동 (홈에서 소개 3장이 다시 열림)
  function replayIntro() {
    local.set('onboarded', false);
    router.push('/home');
  }
  return (
    <Shell active="none" className="gray">
      <div className={s.subHead}>
        <button className={s.backBtn} onClick={back} aria-label="뒤로"><ArrowLeft size={20} /></button>
        <div><h1>설정</h1><p>앱 이용 안내</p></div>
      </div>
      <div className={s.stack} style={{ marginTop: 16 }}>
        <section className={s.menu}>
          <button className={s.mItem} onClick={replayIntro}>
            <span className={s.mIcon}><BookOpen size={22} strokeWidth={1.7} /></span>
            <span className={s.mLabel}>앱 소개 다시 보기</span>
            <ChevronRight size={17} className={s.mArrow} />
          </button>
        </section>
        <section className={s.menu}>
          <div className={s.info}>
            <Info size={18} />
            <p><b>태백 on (시연용)</b><br />매물은 발표용 가상 매물이에요. 저장한 리포트·신청·연락 기록은 이 기기에만 저장돼요.</p>
          </div>
        </section>
      </div>
    </Shell>
  );
}
