import { Shell } from '@/components/shell';
import { NotFound } from '@/components/notfound';

// 없는 주소로 들어왔을 때 (Next.js 기본 영어 404 대신)
export default function NotFoundPage() {
  return (
    <Shell active="none">
      <NotFound />
    </Shell>
  );
}
