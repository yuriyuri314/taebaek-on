'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { compareRange, fmtMan, priceText } from '@/lib/data';
import { myListings, session } from '@/lib/client';
import { Photo } from '@/components/ui';

// 15 공간 등록 완료
export default function RegisterDone() {
  const [l, setL] = useState(undefined);
  useEffect(() => {
    const id = session.get('lastRegistered', null);
    setL(myListings().find(x => x.id === id) || null);
  }, []);

  if (l === undefined) return <main className="app" />;
  if (!l) return (
    <main className="app"><div className="page"><p>등록 정보를 찾을 수 없어요.</p><Link href="/register" className="btn btn-primary">공간 등록하기</Link></div></main>
  );

  const range = compareRange(l.dong, l.deal, myListings().filter(x => x.id !== l.id));

  return (
    <main className="app" style={{ padding: '40px 20px 32px' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--ink)', color: '#fff', fontSize: 32, display: 'grid', placeItems: 'center', margin: '0 auto' }}>✓</div>
        <h1 className="h1" style={{ fontSize: 26, marginTop: 18 }}>공간 등록 완료!</h1>
        <p className="sub" style={{ fontSize: 14 }}>입력한 주소({l.dong})를 기준으로 위치를 표시했어요</p>
      </div>

      <div className="map" style={{ height: 220, borderRadius: 16, marginTop: 22, border: '1.5px dashed #bdbdbd' }}>
        <span className="pin" style={{ left: '50%', top: '45%' }}>내 공간</span>
        <span className="badge outline" style={{ position: 'absolute', left: 12, bottom: 12 }}>지도 · 위치는 꼭 확인해 주세요</span>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="row" style={{ gap: 14 }}>
          <Photo src={l.photo} label="대표 사진" style={{ width: 76, height: 76, flex: 'none' }} />
          <div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{priceText(l)}</div>
            <div className="small">태백시 {l.dong} {l.address}</div>
          </div>
        </div>
        <dl className="kv" style={{ marginTop: 16, fontSize: 14 }}>
          <dt>공간 유형</dt><dd>{l.type} <span className="small">(등록자 확인)</span></dd>
          <dt>면적·층</dt><dd>{l.area}㎡ · {l.floor < 0 ? '지하 1' : l.floor}층</dd>
          <dt>주변 비교</dt>
          <dd>{range ? <>{l.deal} {fmtMan(range.min)}~{fmtMan(range.max)} <span className="small">· 등록 매물 {range.count}건 (시연용)</span></> : <span className="small">비교할 등록 매물이 아직 없어요</span>}</dd>
        </dl>
      </div>

      <Link href="/ai?mode=photo&from=register" className="card gray row" style={{ marginTop: 14, gap: 12 }}>
        <span style={{ fontSize: 22 }}>✨</span>
        <span className="grow"><b>이 공간의 두 번째 삶 보기</b><br /><span className="small">AI가 사진으로 활용 아이디어 3가지를 제안해요</span></span>
        <span>›</span>
      </Link>

      <div className="stack" style={{ marginTop: 22 }}>
        <Link href={`/listing/${l.id}`} className="btn btn-primary">내 매물 보기</Link>
        <Link href="/home" className="btn btn-outline">홈으로</Link>
      </div>
    </main>
  );
}
