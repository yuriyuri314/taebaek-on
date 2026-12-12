import './globals.css';

export const metadata = {
  metadataBase: new URL('https://taebaek-on-app.vercel.app'),
  title: '태백 on',
  description: '태백의 빈집·유휴공간과 청년 창업을 AI로 연결해요',
  // 카톡·메신저로 링크를 공유할 때 보이는 미리보기
  openGraph: {
    title: '태백 on',
    description: '태백의 빈 공간과 청년 창업을 AI로 연결해요',
    url: '/home',
    siteName: '태백 on',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: '태백 on — 빈 공간과 청년 창업을 AI로 연결해요' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        {/* Pretendard 글꼴을 앱 안에 넣어 둠 (외부 CDN이 느려도 같은 모습) */}
        <link rel="stylesheet" href="/fonts/pretendard/pretendardvariable-dynamic-subset.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
