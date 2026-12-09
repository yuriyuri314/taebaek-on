import { redirect } from 'next/navigation';

// Figma 디자인에는 로그인 화면이 없어서 홈으로 바로 이동해요
export default function Root() {
  redirect('/home');
}
