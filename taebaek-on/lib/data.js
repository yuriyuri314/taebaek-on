// ⚠️ 매물·상권 수치는 모두 시연용 예시 데이터입니다. 실제 매물·시세가 아닙니다.

export const DONGS = ['황지동', '상장동', '장성동', '황연동', '철암동', '문곡소도동'];

// AI가 언급해도 되는 태백 지역 자원 (승인된 목록)
export const LOCAL_RESOURCES = {
  특산물: ['고원 채소', '곤드레'],
  관광지: ['황지연못', '태백석탄박물관', '태백산'],
  '탄광 문화': ['탄광촌의 기억', '광부 생활사'],
  축제: ['태백산 눈축제'],
};

// 필터 옵션 (Figma 지도 패널)
export const DEAL_TYPES = ['매매', '월세', '임대보증금'];
export const AREA_OPTIONS = ['40평 이하', '40~80평', '80평 이상'];
export const FLOOR_OPTIONS = ['지하', '1층', '2층', '3층 이상'];
export const USE_OPTIONS = ['근린생활시설', '업무시설', '주거시설', '판매시설', '숙박시설'];
export const PRICE_MAX = 10000; // 만원, 이 값이면 '제한 없음'

// pin: 지도 이미지(390x730) 위 핀 위치(왼쪽 위 기준)
export const LISTINGS = [
  { id: 'TB-0264', use: '업무시설', sub: '업무시설', deal: '월세', deposit: 800, rent: 38, manage: 5, dong: '상장동', place: '황지로', floor: 1, totalFloors: 3, area: 42, walk: 6, zone: '태백 중심상권', img: 'hero-office', thumb: 'card-office', addr: '강원특별자치도 태백시 황지로 118', available: '즉시 입주', options: ['냉난방', '화장실', '간판'], pin: [232, 261] },
  { id: 'TB-0101', use: '근린생활시설', sub: '근린생활시설', deal: '월세', deposit: 1000, rent: 55, manage: 7, dong: '황지동', place: '황지자유시장', floor: 1, totalFloors: 2, area: 52, walk: 2, zone: '황지자유시장', img: 'room-cafe', addr: '강원특별자치도 태백시 황지동 (시연용)', available: '즉시 입주', options: ['냉난방', '주방', '화장실'], pin: [232, 261] },
  { id: 'TB-0102', use: '근린생활시설', sub: '일반음식점', deal: '월세', deposit: 1000, rent: 55, manage: 6, dong: '황지동', place: '황지자유시장', floor: 1, totalFloors: 3, area: 52, walk: 6, zone: '황지자유시장', img: 'room-wood', addr: '강원특별자치도 태백시 황지동 (시연용)', available: '협의', options: ['냉난방', '주방', '화장실', '간판'], pin: [99, 461] },
  { id: 'TB-0103', use: '근린생활시설', sub: '일반음식점', deal: '월세', deposit: 500, rent: 32, manage: 4, dong: '황지동', place: '황지자유시장', floor: 1, totalFloors: 2, area: 46, walk: 10, zone: '황지자유시장', img: 'room-yellow', addr: '강원특별자치도 태백시 황지동 (시연용)', available: '즉시 입주', options: ['주방', '화장실'], pin: [99, 461] },
  { id: 'TB-0201', use: '판매시설', sub: '판매시설', deal: '매매', price: 18000, dong: '황지동', place: '황지동', floor: 1, totalFloors: 1, area: 165, walk: 9, zone: '태백 중심상권', img: 'shop-mart', addr: '강원특별자치도 태백시 황지동 (시연용)', available: '협의', options: ['냉난방', '화장실', '주차', '간판'], pin: [259, 579] },
  { id: 'TB-0202', use: '근린생활시설', sub: '근린생활시설', deal: '임대보증금', deposit: 4500, dong: '황지동', place: '황지동', floor: 2, totalFloors: 3, area: 86, walk: 7, zone: '태백 중심상권', img: 'shop-orange', addr: '강원특별자치도 태백시 황지동 (시연용)', available: '1개월 내', options: ['냉난방', '화장실'], pin: [259, 579] },
  { id: 'TB-0301', use: '판매시설', sub: '판매시설', deal: '월세', deposit: 1000, rent: 45, manage: 5, dong: '황연동', place: '태백역 앞', floor: 1, totalFloors: 2, area: 60, walk: 4, zone: '태백역 상권', img: 'shop-blue', addr: '강원특별자치도 태백시 황연동 (시연용)', available: '즉시 입주', options: ['냉난방', '화장실', '간판'], pin: [40, 170] },
  { id: 'TB-0302', use: '근린생활시설', sub: '근린생활시설', deal: '월세', deposit: 500, rent: 40, manage: 4, dong: '황연동', place: '태백역 앞', floor: 2, totalFloors: 4, area: 72, walk: 5, zone: '태백역 상권', img: 'shop-salon', addr: '강원특별자치도 태백시 황연동 (시연용)', available: '협의', options: ['냉난방', '화장실'], pin: [300, 400] },
  { id: 'TB-0303', use: '근린생활시설', sub: '일반음식점', deal: '임대보증금', deposit: 3000, dong: '상장동', place: '상장동', floor: 1, totalFloors: 2, area: 58, walk: 8, zone: '상장 생활권', img: 'shop-bakery', addr: '강원특별자치도 태백시 상장동 (시연용)', available: '즉시 입주', options: ['주방', '화장실', '주차'], pin: [300, 400] },
  { id: 'TB-0401', use: '숙박시설', sub: '숙박시설', deal: '매매', price: 62000, dong: '문곡소도동', place: '태백산 입구', floor: 2, totalFloors: 3, area: 330, walk: 9, zone: '태백산 관광권', img: 'shop-resort', addr: '강원특별자치도 태백시 문곡소도동 (시연용)', available: '협의', options: ['냉난방', '주방', '화장실', '주차', '간판'], pin: [150, 640] },
  { id: 'TB-0402', use: '주거시설', sub: '주거시설', deal: '월세', deposit: 300, rent: 25, manage: 0, dong: '장성동', place: '장성동', floor: 0, totalFloors: 2, area: 99, walk: 12, zone: '장성 생활권', img: 'news-store', addr: '강원특별자치도 태백시 장성동 (시연용)', available: '즉시 입주', options: ['화장실', '주차'], pin: [150, 640] },
  { id: 'TB-0403', use: '업무시설', sub: '업무시설', deal: '월세', deposit: 500, rent: 30, manage: 5, dong: '황지동', place: '황지로', floor: 3, totalFloors: 4, area: 40, walk: 3, zone: '태백 중심상권', img: 'card-store', addr: '강원특별자치도 태백시 황지동 (시연용)', available: '즉시 입주', options: ['냉난방', '화장실'], pin: [40, 170] },
];

export function getListing(id) {
  return LISTINGS.find(l => l.id === id);
}

export function priceText(l) {
  if (!l) return '';
  if (l.deal === '월세') return `보증금 ${l.deposit.toLocaleString()} · 월 ${l.rent}`;
  if (l.deal === '매매') return `매매 ${fmtMan(l.price)}`;
  if (l.deal === '임대보증금') return `보증금 ${l.deposit.toLocaleString()}`;
  return '임대료 협의';
}

export function pinText(l) {
  if (l.deal === '월세') return `월 ${l.rent}`;
  if (l.deal === '매매') return '매매';
  return '보증금';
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

export const pyeong = m2 => Math.round((m2 / 3.3058) * 10) / 10;
export const floorLabel = f => (f <= 0 ? '지하' : `${f}층`);
export function metaText(l) {
  return `${l.place} · ${floorLabel(l.floor)} · 전용 ${l.area}㎡`;
}

// ---- 필터 ----
export const EMPTY_FILTER = { deal: [], priceMax: PRICE_MAX, area: [], floor: [], use: [] };

function areaBucket(m2) {
  const p = pyeong(m2);
  if (p <= 40) return '40평 이하';
  if (p <= 80) return '40~80평';
  return '80평 이상';
}
function floorBucket(f) {
  if (f <= 0) return '지하';
  if (f >= 3) return '3층 이상';
  return `${f}층`;
}
// 가격 상한은 보증금(매매는 매매가) 기준
const priceBasis = l => (l.deal === '매매' ? l.price : l.deposit || 0);

export function applyFilter(list, f, q = '') {
  const query = q.trim();
  return list.filter(l =>
    (!query || l.dong.includes(query) || l.place.includes(query) || l.zone.includes(query)) &&
    (!f.deal.length || f.deal.includes(l.deal)) &&
    (f.priceMax >= PRICE_MAX || priceBasis(l) <= f.priceMax) &&
    (!f.area.length || f.area.includes(areaBucket(l.area))) &&
    (!f.floor.length || f.floor.includes(floorBucket(l.floor))) &&
    (!f.use.length || f.use.includes(l.use)));
}

export function filterCounts(f) {
  return {
    price: f.deal.length + (f.priceMax < PRICE_MAX ? 1 : 0),
    area: f.area.length,
    floor: f.floor.length,
    use: f.use.length,
  };
}

// 시연용 상권 데이터 (Figma: AI_상권분석_리포트)
export const MARKET = {
  황지동: { summary: '주말 관광객 유입이 많고, 카페 대비 체험형 업종 경쟁이 적은 상권이에요.' },
};

// ---------- 빈 공간 등록 (내가 등록한 공간) ----------
// 사진: 내가 등록한 공간은 올린 사진(dataURL), 시연 매물은 /img 폴더 이미지
export function imgOf(l, thumb = false) {
  if (!l) return '';
  if (l.photos?.length) return thumb ? (l.thumbUrl || l.photos[0]) : l.photos[0];
  return `/img/${thumb ? (l.thumb || l.img) : l.img}.png`;
}

// 동별 지도 핀 위치 (지도 이미지 390x730 기준)
export const DONG_PINS = {
  황지동: [182, 352], 상장동: [292, 318], 황연동: [74, 244], 장성동: [118, 598],
  문곡소도동: [214, 668], 철암동: [318, 612], 삼수동: [62, 420], 구문소동: [262, 700], 통동: [326, 478],
};
export const DONG_NAMES = DONGS;

// 주변 시세: 같은 동·같은 거래유형 매물 기준 (없으면 태백 전체)
export function marketRange(dong, deal) {
  let pool = LISTINGS.filter(l => l.deal === deal && l.dong === dong);
  if (pool.length < 2) pool = LISTINGS.filter(l => l.deal === deal);
  if (!pool.length) return null;
  const pick = k => pool.map(l => l[k]).filter(v => Number.isFinite(v));
  const range = k => { const v = pick(k); return v.length ? [Math.min(...v), Math.max(...v)] : null; };
  return { deposit: range('deposit'), rent: range('rent'), price: range('price'), local: pool.every(l => l.dong === dong) };
}
