'use client';

// 리포트 화면을 PDF 파일로 만들어 내려받기 (서버나 AI 없이 브라우저에서만 처리)
// - data-pdf-ignore 속성이 붙은 요소(버튼 등)는 PDF에서 뺌
// - 화면이 길면 A4 여러 장으로 나눔

export function isKakaoInApp() {
  return typeof navigator !== 'undefined' && /KAKAOTALK/i.test(navigator.userAgent);
}

export async function downloadReportPdf(element, filename) {
  if (!element) throw new Error('리포트를 찾지 못했어요.');
  if (isKakaoInApp()) {
    const e = new Error('카카오톡 안에서는 파일 다운로드가 막혀 있어요. 오른쪽 위 메뉴에서 "다른 브라우저로 열기"를 눌러 주세요.');
    e.code = 'KAKAO';
    throw e;
  }
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);

  // 글꼴이 다 불러와진 뒤에 그려야 글자가 깨지지 않음
  if (document.fonts?.ready) await document.fonts.ready;

  // 복제본에서: 애니메이션 끄기, 가로 캐러셀은 여러 줄로 펼치기, 도넛 그래프는 그림으로 바꾸기
  // 그리고 페이지를 나눌 때 카드·섹션이 잘리지 않도록 각 덩어리의 위치를 기록
  let blocks = [];
  let cloneWidth = element.offsetWidth;
  const onclone = (doc, el) => {
    const st = doc.createElement('style');
    st.textContent = `*{animation:none!important;transition:none!important}
      .carousel{flex-wrap:wrap!important;overflow:visible!important;scroll-snap-type:none!important;row-gap:12px}`;
    doc.head.appendChild(st);
    el.querySelectorAll('[data-pdf-donut]').forEach(d => {
      try {
        const segs = JSON.parse(d.getAttribute('data-pdf-donut'));
        const size = 264, c = doc.createElement('canvas'); c.width = c.height = size;
        const ctx = c.getContext('2d'); let a = -Math.PI / 2;
        segs.forEach(([pct, color]) => {
          const b = a + (pct / 100) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(size / 2, size / 2); ctx.arc(size / 2, size / 2, size / 2, a, b); ctx.closePath();
          ctx.fillStyle = color; ctx.fill(); a = b;
        });
        d.style.background = `url(${c.toDataURL()}) center / cover no-repeat`;
      } catch { /* 그래프를 못 그리면 그대로 둠 */ }
    });
    cloneWidth = el.offsetWidth;
    const top = el.getBoundingClientRect().top;
    blocks = [...el.querySelectorAll(':scope > *, :scope > * > *, :scope > * > * > *')]
      .map(n => { const r = n.getBoundingClientRect(); return [r.top - top, r.bottom - top]; })
      .filter(([t, b]) => b - t > 8);
  };

  const canvas = await html2canvas(element, {
    scale: Math.min(2, (window.devicePixelRatio || 1) * 1.5),
    backgroundColor: '#ffffff',
    useCORS: true,
    logging: false,
    ignoreElements: el => el.hasAttribute?.('data-pdf-ignore'),
    windowWidth: element.scrollWidth,
    onclone,
  });

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const imgW = pageW - margin * 2;
  const pxPerMm = canvas.width / imgW;
  const sliceH = Math.floor((pageH - margin * 2) * pxPerMm); // 한 장에 들어가는 높이(px)
  const k = canvas.width / cloneWidth; // 화면 px → 캔버스 px
  const cuts = blocks.map(([t, b]) => [t * k, b * k]);

  // 긴 화면을 A4 한 장 높이씩 자르되, 카드·섹션 중간이면 그 위에서 자름
  for (let y = 0, page = 0; y < canvas.height; page++) {
    let end = Math.min(canvas.height, y + sliceH);
    if (end < canvas.height) {
      // 자를 수 있는 위치 = 덩어리의 위·아래 경계 중, 작은 덩어리(반 페이지 이하) 한가운데가 아닌 곳
      const small = cuts.filter(([t, b]) => b - t < sliceH * 0.5);
      const ok = c => !small.some(([t, b]) => t + 1 < c && c < b - 1);
      const cands = cuts.flat().filter(c => c > y + sliceH * 0.35 && c <= end && ok(c));
      if (!ok(end) && cands.length) end = Math.floor(Math.max(...cands)) - 2;
    }
    const h = end - y;
    const part = document.createElement('canvas');
    part.width = canvas.width;
    part.height = h;
    part.getContext('2d').drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
    if (page > 0) pdf.addPage();
    pdf.addImage(part.toDataURL('image/jpeg', 0.92), 'JPEG', margin, margin, imgW, h / pxPerMm);
    y = end;
  }

  pdf.save(filename.replace(/[\\/:*?"<>|]/g, '').slice(0, 80));
}
