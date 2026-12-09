import { redirect } from 'next/navigation';

// Figma에 없는 이전 화면 — 기존 주소로 들어오면 /ai로 보냅니다.
export default function Page() {
  redirect('/ai');
}
