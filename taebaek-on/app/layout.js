import './globals.css';

export const metadata = {
  title: '태백 on',
  description: '태백의 빈집·유휴공간과 청년 창업을 AI로 연결해요',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
