// 시연용 상권 지표 (Figma: AI_상권분석_리포트). 황지동은 디자인 값 그대로, 다른 동네는 같은 틀의 예시 값.
const BASE = {
  people: 12480, peopleDiff: 8.2, traffic: 8320, road: '황지로', deals: 34, dealsStore: 21, dealsHouse: 13,
  rent: 42, rentDiff: -4, hourly: [28, 46, 78, 100, 72, 55, 34], female: 54, ages: [24, 32, 27, 17], outsider: 41,
  biz: [{ name: '카페', n: 18 }, { name: '음식점', n: 14 }, { name: '공방·체험', n: 4 }],
  summary: '주말 관광객 유입이 많고, 카페 대비 체험형 업종 경쟁이 적은 상권이에요.',
};

const ROADS = { 황연동: '태백로', 장성동: '장성로', 철암동: '철암로', 상장동: '상장로', 문곡소도동: '태백산로' };

function seed(str) {
  let h = 0;
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h;
}

export function marketFor(dongRaw) {
  const dong = (dongRaw || '황지동').trim();
  if (dong === '황지동') return { dong, ...BASE };
  const s = seed(dong);
  const f = 0.35 + (s % 50) / 100; // 0.35 ~ 0.84
  const shift = s % 3;
  const hourly = BASE.hourly.map((v, i) => Math.max(18, Math.round(v * (0.7 + ((s >> i) % 5) / 10))));
  const max = Math.max(...hourly);
  const ages = [18 + (s % 8), 26 + (s % 9), 28 + (s % 6)];
  ages.push(Math.max(8, 100 - ages[0] - ages[1] - ages[2]));
  return {
    dong,
    people: Math.round(BASE.people * f / 10) * 10,
    peopleDiff: Math.round(((s % 90) / 10 - 3) * 10) / 10,
    traffic: Math.round(BASE.traffic * f / 10) * 10,
    road: ROADS[dong] || '주요 도로',
    deals: Math.max(5, Math.round(BASE.deals * f)),
    dealsStore: Math.max(2, Math.round(BASE.dealsStore * f)),
    dealsHouse: Math.max(2, Math.round(BASE.dealsHouse * f)),
    rent: Math.round(BASE.rent * (0.6 + f / 2)),
    rentDiff: -Math.round(4 + (s % 30)),
    hourly: hourly.map(v => Math.round((v / max) * 100)),
    female: 46 + (s % 12),
    ages,
    outsider: 15 + (s % 30),
    biz: [{ name: '카페', n: 4 + (s % 10) }, { name: '음식점', n: 6 + ((s >> 2) % 10) }, { name: '공방·체험', n: 1 + shift }],
    summary: `${dong}은 ${shift === 0 ? '평일 낮' : shift === 1 ? '오후 시간대' : '주말'} 유동인구가 상대적으로 많고, 공방·체험 업종 경쟁이 적은 편이에요.`,
  };
}
