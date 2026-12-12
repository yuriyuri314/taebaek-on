'use client';

import Link from 'next/link';
import { Sparkles, Calendar, MapPin } from 'lucide-react';
import { CATEGORIES, NOTICES, NEWS } from '@/lib/content';
import { Shell, useDragScroll } from '@/components/shell';
import { Onboarding } from '@/components/onboarding';
import s from './home.module.css';

// Figma: 메인 (363:567)
export default function Home() {
  const noticeRef = useDragScroll(1);
  const newsRef = useDragScroll(1);
  return (
    <Shell active="/home">
      <Onboarding />
      <div className={s.wrap}>
        {/* 배너: 탭하면 AI 페이지 */}
        <Link href="/ai" className={s.banner}>
          <span className={s.glow1} />
          <span className={s.glow2} />
          <img className={s.mascot} src="/img/mascot-idea.png" alt="아이디어를 떠올린 태백이 마스코트" />
          <div className={s.bannerText}>
            <span className={s.pill}><Sparkles size={14} strokeWidth={1.8} />AI 창업 길잡이</span>
            <h1 className={s.bannerTitle}>뭘 준비해야 할지<br />막막하셨나요?</h1>
            <p className={s.bannerSub}>맞춤 창업 단계와 상권을 분석해 드려요</p>
          </div>
        </Link>

        {/* 내 창업 분야는? — 탭하면 지도로 이동 후 분야별 필터 */}
        <section>
          <h2 className="sec-title px20">내 창업 분야는?</h2>
          <div className={s.grid}>
            {CATEGORIES.map(c => (
              <Link key={c.name} href={`/map?cat=${encodeURIComponent(c.name)}`} className={s.cat}>
                <span className={s.catImg}><img src={`/img/cat-${c.img}.jpg`} alt="" /></span>
                <span className={s.catLabel}>{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 공고 캐러셀 */}
      <section className={s.carouselSec}>
        <div className="px20">
          <p className="eyebrow">Announcement</p>
          <h2 className="sec-title" style={{ paddingTop: 4 }}>태백에서 시작해 볼까요?</h2>
        </div>
        <div className="carousel" ref={noticeRef} style={{ paddingTop: 16 }}>
          {NOTICES.map(n => (
            <Link key={n.id} href={`/home/notice/${n.id}`} className={s.notice}>
              <div className={s.noticeTop}>
                <div className={s.noticeLeft}>
                  <span className={s.tag} style={{ background: n.tagColor }}>{n.tag}</span>
                  <h3 className={s.noticeTitle} style={{ fontSize: n.titleSize }}>{n.title}</h3>
                </div>
                <img className={s.noticeImg} src={`/img/${n.img}.jpg`} alt="" />
              </div>
              <div className={s.noticeMeta}>
                <span><Calendar size={14} />{n.date}</span>
                <span><MapPin size={14} />{n.place}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 우리 동네 새 소식 캐러셀 */}
      <section className={s.carouselSec} style={{ marginTop: 8 }}>
        <div className="px20">
          <p className="eyebrow">LOCAL NEWS</p>
          <h2 className="sec-title" style={{ paddingTop: 4 }}>우리 동네 새 소식</h2>
        </div>
        <div className="carousel" ref={newsRef} style={{ paddingTop: 16 }}>
          {NEWS.map(n => (
            <Link key={n.id} href={`/home/news/${n.id}`} className={s.news}>
              <img src={`/img/${n.img}.jpg`} alt="" />
              <span className={s.newsShade} />
              <div className={s.newsBody}>
                <span className={s.newsTag}>{n.tag}</span>
                <div>
                  <h3 className={s.newsTitle}>{n.title}</h3>
                  <p className={s.newsSub}>{n.sub}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </Shell>
  );
}
