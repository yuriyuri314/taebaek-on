// ⚠️ 모든 매물·공고·상권 수치는 시연용 예시 데이터입니다. 실제 매물·시세·공고가 아닙니다.

export const DONGS = ['황지동', '장성동', '황연동', '철암동', '상장동', '문곡소도동'];

export const SPACE_TYPES = ['상가', '빈집', '창고', '사무실', '기타'];

export const INDUSTRIES = [
  { name: '요식', icon: '🍲' }, { name: '뷰티', icon: '💇' }, { name: '패션', icon: '👕' },
  { name: '일반사무', icon: '💼' }, { name: '의료', icon: '🩺' }, { name: '건강', icon: '🧘' },
  { name: '제조업', icon: '🛠️' }, { name: '숙박', icon: '🛏️' }, { name: '유통', icon: '📦' },
  { name: '건설', icon: '🏗️' }, { name: '교육', icon: '📚' },
];

// AI가 언급해도 되는 태백 지역 자원 (승인된 목록)
export const LOCAL_RESOURCES = {
  특산물: ['고원 채소', '곤드레'],
  관광지: ['황지연못', '태백석탄박물관', '태백산'],
  '탄광 문화': ['탄광촌의 기억', '광부 생활사'],
  축제: ['태백산 눈축제'],
};

export const LISTINGS = [
  {
    id: '100101', type: '상가', floor: 1, totalFloors: 3, area: 46, deal: '월세', deposit: 500, rent: 40, manage: 5,
    dong: '황지동', tags: ['대로변', '즉시 입주 가능'], structure: '단일 홀 · 화장실 1', available: '즉시 입주', premium: '없음',
    options: ['에어컨', '화장실', '간판'], walk: { 편의점: 2, '태백역 · 버스터미널': 9, '경찰서 · 파출소': 6, '관광지 (황지연못)': 4 },
    x: 30, y: 38, daysAgo: 1, tone: '#d9d4cc',
  },
  {
    id: '100102', type: '빈집', floor: 2, totalFloors: 2, area: 82, deal: '매매', price: 9500,
    dong: '장성동', tags: ['마당 있음', '리모델링 필요'], structure: '방 3 · 주방 · 마당', available: '협의', premium: '없음',
    options: ['주방', '주차'], walk: { 편의점: 6, '태백역 · 버스터미널': 25, '경찰서 · 파출소': 8, '관광지 (태백석탄박물관)': 12 },
    x: 66, y: 70, daysAgo: 3, tone: '#cfd6cf',
  },
  {
    id: '100103', type: '상가', floor: 2, totalFloors: 4, area: 60, deal: '전세', deposit: 6000,
    dong: '황연동', tags: ['역 근처', '주차 가능'], structure: '오픈형 · 화장실 1', available: '1개월 내', premium: '없음',
    options: ['에어컨', '화장실', '주차'], walk: { 편의점: 3, '태백역 · 버스터미널': 5, '경찰서 · 파출소': 7, '관광지 (황지연못)': 10 },
    x: 52, y: 30, daysAgo: 2, tone: '#d6d2dc',
  },
  {
    id: '100104', type: '창고', floor: 1, totalFloors: 1, area: 99, deal: '월세', deposit: 300, rent: 25, manage: 0,
    dong: '철암동', tags: ['층고 높음', '작업 공간'], structure: '단일 공간 · 셔터', available: '즉시 입주', premium: '없음',
    options: ['주차'], walk: { 편의점: 8, '태백역 · 버스터미널': 30, '경찰서 · 파출소': 10, '관광지 (철암탄광역사촌)': 5 },
    x: 78, y: 48, daysAgo: 5, tone: '#d4d0c4',
  },
  {
    id: '100105', type: '상가', floor: 1, totalFloors: 2, area: 33, deal: '월세', deposit: 300, rent: 30, manage: 3,
    dong: '황지동', tags: ['골목 코너', '큰 창'], structure: '단일 홀 · 공용 화장실', available: '즉시 입주', premium: '없음',
    options: ['에어컨', '간판'], walk: { 편의점: 1, '태백역 · 버스터미널': 11, '경찰서 · 파출소': 5, '관광지 (황지연못)': 3 },
    x: 36, y: 46, daysAgo: 0, tone: '#dcd6cb',
  },
  {
    id: '100106', type: '사무실', floor: 3, totalFloors: 4, area: 40, deal: '월세', deposit: 500, rent: 35, manage: 6,
    dong: '상장동', tags: ['엘리베이터 없음', '채광 좋음'], structure: '사무실 1 · 탕비 공간', available: '협의', premium: '없음',
    options: ['에어컨', '화장실'], walk: { 편의점: 4, '태백역 · 버스터미널': 15, '경찰서 · 파출소': 9, '관광지 (태백산)': 40 },
    x: 18, y: 62, daysAgo: 6, tone: '#d0d6da',
  },
  {
    id: '100107', type: '빈집', floor: 1, totalFloors: 1, area: 66, deal: '월세', deposit: 200, rent: 20, manage: 0,
    dong: '문곡소도동', tags: ['단독', '산 조망'], structure: '방 2 · 주방', available: '즉시 입주', premium: '없음',
    options: ['주방', '주차'], walk: { 편의점: 10, '태백역 · 버스터미널': 20, '경찰서 · 파출소': 12, '관광지 (태백산)': 8 },
    x: 58, y: 84, daysAgo: 4, tone: '#cdd5cb',
  },
];

export const NOTICES = [
  { id: 1, status: '모집중', dday: 'D-12', title: '청년 창업 지원사업 모집 (예시)', org: '태백시청', summary: '시연용 예시 공고예요. 실제 공고는 태백시청 누리집에서 확인하세요.' },
  { id: 2, status: '모집중', dday: 'D-20', title: '빈 점포 리모델링 지원 (예시)', org: '태백시', summary: '시연용 예시 공고예요. 지원 조건은 실제 공고문에서 확인하세요.' },
  { id: 3, status: '예정', dday: '예정', title: '로컬 창업 교육 프로그램 (예시)', org: '지역 창업 지원기관', summary: '시연용 예시예요.' },
];

export const STORIES = [
  { id: 1, pages: 5, title: '탄광촌에서\n청년 마을로,\n태백의 오늘', tone: '#d8d3c8' },
  { id: 2, pages: 4, title: '[창업자 인터뷰]\n황지동 작은 가게\n이야기', tone: '#cfd4d8' },
];

// 시연용 상권 데이터 (실제 공공데이터 연결 전 자리표시)
export const MARKET = {
  황지동: { people: 8400, peopleDiff: 3, traffic: 5200, road: '황지로', deals: 41, dealsStore: 17, dealsHouse: 24, rentPer33: 4.2, rentDiff: -6, hourly: [18, 32, 62, 80, 58, 40, 20], weekend: [20, 40, 78, 96, 70, 46, 22], ages: { '20대': 18, '30대': 21, '40대': 23, '50대+': 38 }, outsider: 34, biz: { 카페: 24, 음식점: 51, '공방·체험': 3 } },
  장성동: { people: 3100, peopleDiff: -2, traffic: 2100, road: '장성로', deals: 15, dealsStore: 4, dealsHouse: 11, rentPer33: 2.6, rentDiff: -30, hourly: [22, 40, 50, 46, 44, 30, 12], weekend: [16, 30, 48, 52, 40, 26, 10], ages: { '20대': 9, '30대': 14, '40대': 22, '50대+': 55 }, outsider: 12, biz: { 카페: 6, 음식점: 19, '공방·체험': 1 } },
  황연동: { people: 6200, peopleDiff: 1, traffic: 4300, road: '태백로', deals: 28, dealsStore: 11, dealsHouse: 17, rentPer33: 3.8, rentDiff: -12, hourly: [24, 46, 60, 64, 70, 38, 16], weekend: [18, 36, 64, 72, 60, 34, 14], ages: { '20대': 15, '30대': 19, '40대': 24, '50대+': 42 }, outsider: 27, biz: { 카페: 15, 음식점: 33, '공방·체험': 2 } },
  철암동: { people: 1900, peopleDiff: 4, traffic: 1500, road: '철암로', deals: 9, dealsStore: 3, dealsHouse: 6, rentPer33: 1.9, rentDiff: -45, hourly: [10, 20, 34, 40, 30, 16, 6], weekend: [14, 30, 58, 66, 44, 20, 8], ages: { '20대': 8, '30대': 12, '40대': 18, '50대+': 62 }, outsider: 41, biz: { 카페: 3, 음식점: 8, '공방·체험': 1 } },
};
export const MARKET_DEFAULT = '황지동';

export function priceText(l) {
  if (!l) return '';
  if (l.deal === '월세') return `월세 ${l.deposit}/${l.rent}`;
  if (l.deal === '전세') return `전세 ${fmtMan(l.deposit)}`;
  if (l.deal === '매매') return `매매 ${fmtMan(l.price)}`;
  if (l.deal === '무상 임대') return '무상 임대';
  return l.deal || '';
}

export function fmtMan(v) {
  const n = Number(v) || 0;
  if (n >= 10000) {
    const eok = Math.floor(n / 10000);
    const rest = n % 10000;
    return rest ? `${eok}억 ${rest.toLocaleString()}` : `${eok}억`;
  }
  return `${n.toLocaleString()}만`;
}

// 같은 동·같은 거래유형 시연용 매물로 비교 범위 계산 (건수와 함께 반환)
export function compareRange(dong, deal, extra = []) {
  const pool = [...LISTINGS, ...extra].filter(l => l.dong === dong && l.deal === deal);
  if (!pool.length) return null;
  const key = deal === '월세' ? 'rent' : deal === '전세' ? 'deposit' : deal === '매매' ? 'price' : null;
  if (!key) return null;
  const vals = pool.map(l => Number(l[key])).filter(v => v > 0);
  if (!vals.length) return null;
  return { min: Math.min(...vals), max: Math.max(...vals), count: vals.length, key };
}
