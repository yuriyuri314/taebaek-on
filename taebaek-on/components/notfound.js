import Link from 'next/link';
import { Home } from 'lucide-react';
import s from './notfound.module.css';

// 없는 주소·없는 공고/소식일 때 보여주는 안내 (앱 디자인에 맞춤)
export function NotFound({ title = '페이지를 찾을 수 없어요', sub = '주소가 바뀌었거나 없어진 페이지예요.', backHref = '/home', backLabel = '홈으로' }) {
  return (
    <div className={s.wrap}>
      <img className={s.mascot} src="/img/mascot-look.png" alt="" />
      <h1 className={s.title}>{title}</h1>
      <p className={s.sub}>{sub}</p>
      <Link href={backHref} className={s.btn}><Home size={18} />{backLabel}</Link>
    </div>
  );
}
