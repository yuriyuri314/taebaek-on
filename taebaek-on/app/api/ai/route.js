// 태백 on AI 서버 — 앱이 보낸 사진·조건을 Gemini에 전달하고, 결과를 검증해 돌려준다.
// API 키는 Vercel 환경변수(GEMINI_API_KEY)에만 둔다. 키가 없으면 '시연용 예시 결과'를 돌려준다.

import { LISTINGS, LOCAL_RESOURCES, priceText } from '@/lib/data';

export const runtime = 'nodejs';
export const maxDuration = 60;

const PURPOSES = ['공방', '전시', '체험공간'];
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_B64 = 1_400_000;
const MAX_TOTAL_B64 = 3_600_000;

const RESOURCE_TEXT = Object.entries(LOCAL_RESOURCES).map(([k, v]) => `${k}: ${v.join(', ')}`).join(' / ');

const BASE_RULES = `
[반드시 지킬 규칙]
- 한국어로, 짧고 쉬운 문장으로 쓴다.
- 사진에 실제로 보이는 것과 추측을 구분한다. 보이지 않는 것은 "알 수 없음" 또는 "확인 필요"로 남긴다.
- 정확한 면적, 임대료·가격, 영업 허가 가능 여부, 건물 안전·구조, 실제 공실 여부, 수익·매출을 단정하거나 숫자로 만들어 내지 않는다.
- 태백 지역 자원은 다음 목록 안에서만 언급한다: ${RESOURCE_TEXT}
- 실존 인물, 실제 업체명, 실제 지원사업명, 관광객 수 같은 통계를 지어내지 않는다.
- AI는 판정자가 아니라 사용자가 더 잘 관찰하고 질문하도록 돕는 조력자다.`;

// ---------------- 작업별 지시문 ----------------
function spacePrompt({ purpose, listing, labels }) {
  return `당신은 태백의 빈 공간을 둘러보는 청년 창업자를 돕는 'AI 공간 동행'이다.
사용자가 올린 사진: ${labels.join(', ')}. 희망 활용 방식: ${purpose}.
${listing ? `연결된 매물 정보(등록된 값): ${listing}` : ''}
사진을 보고 아래 JSON 형식으로만 답하라.
{
 "space_character": "공간의 성격을 한 문장으로 (예: 골목에서 바로 보이는 1층, '발견'이 강한 공간)",
 "observations": [{"text": "사진에서 보이는 단서", "evidence": "어느 사진(외관/내부/입구)", "confidence": "high|medium|low"}],  // 3~5개
 "unknowns": ["사진만으로 알 수 없는 것"],  // 3~5개 (예: 정확한 면적, 전기 용량, 화장실 사용 조건)
 "scenarios": [{"name": "콘셉트 이름", "one_line": "한 줄 설명", "fit_reason": "어떤 사진 단서와 연결되는지", "target_customer": "어울리는 고객", "minimum_changes": ["필요한 최소 변경"], "assumptions": ["이 제안이 성립하려면 확인할 전제"]}],  // 정확히 3개, 고객·운영 방식이 서로 달라야 한다. 첫 번째는 '${purpose}' 중심
 "photo_missions": [{"title": "추가로 찍을 사진", "reason": "왜 필요한지"}],  // 3개
 "owner_questions": ["중개사·건물주에게 물어볼 질문"]  // 3~5개
}
${BASE_RULES}`;
}

function registerPrompt({ labels }) {
  return `당신은 빈 공간 등록을 돕는 조력자다. 등록자가 올린 사진: ${labels.join(', ')}.
사진을 보고 등록 '초안'을 아래 JSON 형식으로만 답하라. 등록자가 직접 확인·수정한다.
{
 "space_type": "상가|빈집|창고|사무실|기타 중 하나",
 "type_reason": "그렇게 추정한 사진 단서 한 문장",
 "floor_hint": "사진으로 추정되는 층 정보 또는 '알 수 없음'",
 "observations": [{"text": "보이는 단서", "evidence": "어느 사진", "confidence": "high|medium|low"}],  // 3개
 "photo_missions": [{"title": "추가로 찍으면 좋은 사진", "reason": "이유"}],  // 3개 (설비, 도로 맞은편, 채광 등)
 "intro_draft": "사진에 보이는 사실만으로 쓴 40자 이내 한 줄 소개"
}
면적과 가격은 절대 추정하지 않는다.
${BASE_RULES}`;
}

function planPrompt(c) {
  return `당신은 태백에서 창업을 준비하는 청년을 돕는 'AI 창업 설계' 조력자다.
사용자 조건: 희망 업종 ${c.industries.join(', ') || '미정'} / 예산 ${c.budget || '미입력'} / 희망 지역 ${c.dong || '태백시 전체'} / 희망 공간 ${c.spaceTypes.join(', ') || '상관없음'} / 운영 형태 ${c.staff || '미정'} / 경력·역량 ${c.experience || '미입력'} / 연계 지역 자원 ${c.resources.join(', ') || '없음'}${c.concept ? ` / 사진 분석에서 고른 콘셉트: ${c.concept}` : ''}.
'1순위 정답' 대신 서로 다른 3가지 길을 비교하도록 아래 JSON 형식으로만 답하라.
{
 "summary": "조건을 한 문장으로 요약",
 "paths": [{
   "name": "창업 아이템 이름",
   "one_line": "한 줄 설명",
   "why": "사용자 조건(역량·예산·자원)과 어떻게 연결되는지",
   "target_customer": "가장 어울리는 고객",
   "space_needs": ["필요한 공간 조건"],
   "resource_ideas": [{"resource": "지역 자원 이름", "idea": "연계 아이디어"}],
   "assumptions": ["이 길이 성립하려면 확인할 전제"],
   "risks": [{"risk": "리스크", "check": "사용자가 할 수 있는 확인 행동"}]
 }],  // 정확히 3개, 고객·운영 방식이 서로 달라야 한다
 "cost_items": [{"item": "비용 항목", "what_to_check": "금액을 정하려면 무엇을 확인해야 하는지"}],  // 4개, 금액 숫자는 쓰지 않는다
 "week_test": ["정식 계약 전 일주일 동안 해볼 작은 수요 검증 행동"]  // 4단계
}
${BASE_RULES}`;
}

function questionsPrompt({ listing, purpose }) {
  return `당신은 매물 문의 전에 '공간 탐정'처럼 질문을 준비해 주는 조력자다.
매물 정보(등록된 값): ${listing}. 사용자의 희망 활용 방식: ${purpose}.
아래 JSON 형식으로만 답하라.
{
 "questions": ["중개사·건물주에게 물어볼 구체적 질문"],  // 5개 (간판, 화장실, 전기·환기, 운영 시간, 원상복구 등)
 "message_draft": "위 질문 중 핵심 3개를 담은 정중한 문자 문의 초안 (사용자가 수정 후 보냄)"
}
허가 여부나 계약 조건을 대신 답하지 않는다.
${BASE_RULES}`;
}

function chatSystem() {
  const listingText = LISTINGS.map(l => `[매물:${l.id}] ${l.dong} ${l.type} ${l.floor}층 ${l.area}㎡ ${priceText(l)} (${l.tags.join(', ')})`).join('\n');
  return `당신은 '태백 on' 앱의 AI 창업 상담사다. 태백에서 빈 공간을 활용해 창업하려는 청년을 돕는다.
앱에 등록된 시연용 매물 목록:
${listingText}
- 매물을 추천할 때는 위 목록에서만 고르고 [매물:번호] 형식으로 표시한다. 목록 매물은 시연용 데이터라는 점을 잊지 않는다.
- 사진이 함께 오면 답변을 "📷 사진에서 보인 것 / 💭 가정 / ✅ 확인할 점" 3단으로 쓴다.
- 지원금·상권 수치·임대 시세 질문에는 숫자를 지어내지 말고, 확인할 곳(태백시청 공고, 앱의 상권 리포트, 중개사)과 확인 방법을 안내한다.
- 답변은 6~8문장 이내로 간결하게, 마크다운 기호(#, **)는 쓰지 않는다.
${BASE_RULES}`;
}

// ---------------- 시연용 예시 결과 (API 키가 없을 때) ----------------
const DEMO = {
  space: purpose => ({
    space_character: '도로 쪽 큰 창이 있어 지나가는 사람에게 안이 잘 보이는, \'발견\'이 강한 공간으로 보여요.',
    observations: [
      { text: '도로 쪽을 향한 큰 유리창이 보여요', evidence: '외관', confidence: 'medium' },
      { text: '기둥 없이 트인 단일 홀 구조로 보여요', evidence: '내부', confidence: 'medium' },
      { text: '보행자 눈높이에 출입구가 있어요', evidence: '입구', confidence: 'high' },
    ],
    unknowns: ['정확한 면적', '전기 용량과 콘센트 위치', '화장실 단독 사용 여부', '환기 설비 유무'],
    scenarios: [
      { name: `탄광 기억을 담은 작은 ${purpose}`, one_line: '창가에서 작업 과정이 보이는 지역 테마 공간', fit_reason: '큰 창이 쇼윈도 역할을 해 지나가는 사람의 발길을 끌 수 있어요', target_customer: '황지연못을 찾은 주말 관광객', minimum_changes: ['이동식 작업 테이블', '창가 조명'], assumptions: ['주말 방문객이 이 길을 지나는지', '전기 용량이 장비에 충분한지'] },
      { name: '예약형 원데이 클래스', one_line: '소규모 인원이 2시간 체험하는 수업 공간', fit_reason: '트인 홀 구조라 테이블 배치를 바꾸기 쉬워 보여요', target_customer: '여행 일정 중 체험을 찾는 2~4인 방문객', minimum_changes: ['단체 테이블', '수업용 수납장'], assumptions: ['수업 운영 시간에 제한이 없는지', '화장실을 손님이 쓸 수 있는지'] },
      { name: '로컬 작가 주말 팝업', one_line: '주말마다 다른 작가가 전시·판매하는 공간', fit_reason: '긴 벽면이 전시 벽으로 쓰기 좋아 보여요', target_customer: '지역 주민과 작가 커뮤니티', minimum_changes: ['벽면 레일', '간단한 안내 그래픽'], assumptions: ['단기 공간 대여가 계약상 가능한지', '참여할 작가가 있는지'] },
    ],
    photo_missions: [
      { title: '전기 분전반 사진', reason: `${purpose} 장비를 쓸 수 있을지 확인하려면 필요해요` },
      { title: '도로 맞은편에서 찍은 입구 사진', reason: '지나가는 사람에게 입구가 보이는지 판단할 수 있어요' },
      { title: '오후 3시쯤 창가 사진', reason: '작업·전시에 필요한 자연광을 확인할 수 있어요' },
    ],
    owner_questions: ['간판과 외벽을 사용할 수 있나요?', '화장실은 단독으로 사용하나요?', '저녁·주말 수업 운영에 제한이 있나요?', '퇴거 시 원상복구 범위는 어디까지인가요?'],
  }),
  register: () => ({
    space_type: '상가',
    type_reason: '도로에 접한 유리 출입문과 넓은 창이 보여 상가로 추정돼요',
    floor_hint: '1층으로 보여요 (확인 필요)',
    observations: [
      { text: '도로에 접한 유리 출입문', evidence: '외관', confidence: 'medium' },
      { text: '비어 있는 단일 홀 내부', evidence: '내부', confidence: 'medium' },
      { text: '간판을 달았던 흔적이 있는 외벽', evidence: '간판/입구', confidence: 'low' },
    ],
    photo_missions: [
      { title: '전기 분전반', reason: '창업자가 가장 먼저 묻는 설비 정보예요' },
      { title: '화장실', reason: '단독·공용 여부를 사진으로 함께 보여 주면 문의가 줄어요' },
      { title: '도로 맞은편 전경', reason: '주변 거리 분위기를 보여 줄 수 있어요' },
    ],
    intro_draft: '큰 창이 있는 1층 빈 상가, 내부가 트여 있어요',
  }),
  plan: c => ({
    summary: `${c.industries.join('·') || '업종 미정'}, ${c.staff || '운영 형태 미정'} 운영, ${c.dong || '태백시'} 희망 조건이에요.`,
    paths: [
      { name: '탄광 테마 체험 카페', one_line: '음료와 함께 짧은 탄광 문화 체험을 곁들이는 공간', why: '카페 운영과 체험 프로그램을 함께 해 객단가를 높일 수 있어요', target_customer: '태백석탄박물관 방문 관광객', space_needs: ['1층', '6인 이상 테이블 공간'], resource_ideas: [{ resource: '태백석탄박물관', idea: '관람 후 들르는 동선의 체험 세트' }], assumptions: ['관광객이 지나는 동선인지', '1인 운영으로 체험까지 가능한지'], risks: [{ risk: '비수기(겨울) 관광객 감소', check: '태백산 눈축제 기간 운영 계획 세우기' }] },
      { name: '로컬 소품 공방', one_line: '탄광 기억을 주제로 한 소품을 만들고 파는 공방', why: '공예 경험을 살리고 초기 설비 부담이 비교적 작을 수 있어요', target_customer: '기념품을 찾는 방문객, 지역 주민', space_needs: ['작업대 놓을 공간', '환기'], resource_ideas: [{ resource: '탄광촌의 기억', idea: '광부 도시락통 모양 소품' }], assumptions: ['온라인 판매 병행 가능 여부', '재료 조달 경로'], risks: [{ risk: '판매 채널 부족', check: '플리마켓에 1회 시험 출점' }] },
      { name: '주민 커뮤니티 공간', one_line: '평일 주민 모임·수업, 주말 대관을 하는 공간', why: '관광 비수기에도 지역 주민 수요로 운영할 수 있어요', target_customer: '지역 주민, 소모임', space_needs: ['다목적 홀', '화장실'], resource_ideas: [{ resource: '고원 채소', idea: '제철 채소 쿠킹 클래스' }], assumptions: ['주민 모임 수요가 있는지', '대관 운영 규칙'], risks: [{ risk: '수익 구조가 약할 수 있음', check: '지역 단체 3곳에 대관 수요 물어보기' }] },
    ],
    cost_items: [
      { item: '보증금·월세', what_to_check: '관심 매물의 실제 조건을 중개사에게 확인' },
      { item: '인테리어', what_to_check: '현장 사진으로 업체 2곳 이상 견적 받기' },
      { item: '설비·장비', what_to_check: '전기 용량 확인 후 필요한 장비 목록 정리' },
      { item: '월 운영비', what_to_check: '관리비·공과금을 건물주에게 확인' },
    ],
    week_test: ['콘셉트 소개문 1장 만들기', '관심 있는 사람 5명 인터뷰', '후보 공간 사용 가능 여부 확인', '하루 시험 운영 또는 팝업'],
  }),
  questions: purpose => ({
    questions: [
      '간판과 외벽을 사용할 수 있나요?',
      '화장실은 단독 사용인가요, 공용인가요?',
      `${purpose} 장비를 쓸 만큼 전기 용량이 되나요?`,
      '저녁·주말 운영에 제한이 있나요?',
      '퇴거 시 원상복구 범위는 어디까지인가요?',
    ],
    message_draft: `안녕하세요, 태백 on에서 매물을 보고 연락드려요. ${purpose} 용도로 관심이 있어 몇 가지 여쭤봐도 될까요? 1) 간판 설치가 가능한지 2) 화장실이 단독 사용인지 3) 전기 용량이 어느 정도인지 궁금합니다. 감사합니다.`,
  }),
  chat: hasImage => hasImage
    ? '📷 사진에서 보인 것\n큰 창과 트인 내부가 보여요.\n\n💭 가정\n창가를 작업 공간으로 쓰면 지나가는 사람에게 잘 보일 수 있어요.\n\n✅ 확인할 점\n전기 분전반, 화장실 사용 조건, 간판 설치 가능 여부를 확인해 보세요.\n\n(시연용 예시 답변이에요)'
    : '좋은 질문이에요. 1인 카페라면 좌석 수보다 작업 동선과 회전율이 더 중요해요. 시연용 매물 중에서는 황지동의 작은 1층 상가 [매물:100105]를 먼저 살펴볼 만해요. 실제 임대 조건과 유동인구는 중개사와 상권 리포트에서 꼭 확인해 주세요.\n\n(API 키가 설정되지 않아 시연용 예시 답변을 보여드리고 있어요)',
};

// ---------------- 공통 유틸 ----------------
const str = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const arr = (v, n = 5) => (Array.isArray(v) ? v.slice(0, n) : []);
const strs = (v, n = 5, max = 200) => arr(v, n).map(x => str(x, max)).filter(Boolean);
const conf = v => (['high', 'medium', 'low'].includes(v) ? v : 'low');

function normObs(v, n = 5) {
  return arr(v, n).map(o => ({ text: str(o?.text, 160), evidence: str(o?.evidence, 40), confidence: conf(o?.confidence) })).filter(o => o.text);
}
function normMissions(v) {
  return arr(v, 4).map(m => ({ title: str(m?.title, 60), reason: str(m?.reason, 160) })).filter(m => m.title);
}

const NORMALIZE = {
  space: d => ({
    space_character: str(d.space_character, 200),
    observations: normObs(d.observations),
    unknowns: strs(d.unknowns, 6, 80),
    scenarios: arr(d.scenarios, 3).map(s => ({
      name: str(s?.name, 60), one_line: str(s?.one_line, 120), fit_reason: str(s?.fit_reason, 200),
      target_customer: str(s?.target_customer, 100), minimum_changes: strs(s?.minimum_changes, 4, 60), assumptions: strs(s?.assumptions, 4, 100),
    })).filter(s => s.name),
    photo_missions: normMissions(d.photo_missions),
    owner_questions: strs(d.owner_questions, 5, 140),
  }),
  register: d => ({
    space_type: ['상가', '빈집', '창고', '사무실', '기타'].includes(d.space_type) ? d.space_type : '기타',
    type_reason: str(d.type_reason, 160),
    floor_hint: str(d.floor_hint, 60) || '알 수 없음',
    observations: normObs(d.observations, 4),
    photo_missions: normMissions(d.photo_missions),
    intro_draft: str(d.intro_draft, 60),
  }),
  plan: d => ({
    summary: str(d.summary, 200),
    paths: arr(d.paths, 3).map(p => ({
      name: str(p?.name, 60), one_line: str(p?.one_line, 120), why: str(p?.why, 220), target_customer: str(p?.target_customer, 100),
      space_needs: strs(p?.space_needs, 4, 60),
      resource_ideas: arr(p?.resource_ideas, 3).map(r => ({ resource: str(r?.resource, 30), idea: str(r?.idea, 120) })).filter(r => r.idea),
      assumptions: strs(p?.assumptions, 4, 100),
      risks: arr(p?.risks, 3).map(r => ({ risk: str(r?.risk, 100), check: str(r?.check, 120) })).filter(r => r.risk),
    })).filter(p => p.name),
    cost_items: arr(d.cost_items, 5).map(c => ({ item: str(c?.item, 30), what_to_check: str(c?.what_to_check, 140) })).filter(c => c.item),
    week_test: strs(d.week_test, 5, 120),
  }),
  questions: d => ({ questions: strs(d.questions, 6, 140), message_draft: str(d.message_draft, 500) }),
};

function badRequest(msg) {
  return Response.json({ error: msg }, { status: 400 });
}

function validateImages(images, max) {
  if (!Array.isArray(images)) return { error: '사진 정보가 올바르지 않아요.' };
  if (images.length > max) return { error: `사진은 최대 ${max}장까지 보낼 수 있어요.` };
  let total = 0;
  const clean = [];
  for (const img of images) {
    if (!img || typeof img.data !== 'string' || !IMAGE_TYPES.includes(img.mimeType)) return { error: 'JPEG·PNG 사진만 보낼 수 있어요.' };
    if (img.data.length > MAX_IMAGE_B64) return { error: '사진 한 장의 용량이 너무 커요.' };
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(img.data)) return { error: '사진 데이터가 올바르지 않아요.' };
    total += img.data.length;
    clean.push({ label: str(img.label, 20) || '사진', data: img.data, mimeType: img.mimeType });
  }
  if (total > MAX_TOTAL_B64) return { error: '사진 전체 용량이 너무 커요. 사진 수를 줄여 주세요.' };
  return { images: clean };
}

async function callGemini({ system, contents, json }) {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 50_000);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.7, ...(json ? { responseMimeType: 'application/json' } : {}) },
      }),
      signal: ctrl.signal,
    });
    if (res.status === 429) return { error: '무료 사용량 한도에 도달했어요. 잠시 후 다시 시도해 주세요.', status: 429 };
    if (res.status === 404) return { error: `AI 모델(${model})을 찾을 수 없어요. Vercel의 GEMINI_MODEL 값을 확인해 주세요.`, status: 502 };
    if (res.status === 400 || res.status === 403) return { error: 'AI 연결 설정(API 키·모델)을 확인해 주세요.', status: 502 };
    if (!res.ok) return { error: 'AI 연결에 실패했어요. 잠시 후 다시 시도해 주세요.', status: 502 };
    const data = await res.json();
    const cand = data.candidates?.[0];
    const text = cand?.content?.parts?.map(p => p.text || '').join('').trim();
    if (!text) return { error: '분석 결과가 비어 있어요. 다른 사진으로 다시 시도해 주세요.', status: 502 };
    return { text };
  } catch (e) {
    if (e?.name === 'AbortError') return { error: 'AI 응답이 늦어지고 있어요. 다시 시도해 주세요.', status: 504 };
    return { error: 'AI 서비스에 연결하지 못했어요.', status: 502 };
  } finally {
    clearTimeout(timer);
  }
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) {
      try { return JSON.parse(m[0]); } catch { /* fallthrough */ }
    }
    return null;
  }
}

function imageParts(images) {
  return images.flatMap(img => [
    { text: `[${img.label} 사진]` },
    { inline_data: { mime_type: img.mimeType, data: img.data } },
  ]);
}

// ---------------- 핸들러 ----------------
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return badRequest('요청 형식이 올바르지 않아요.');
  }
  const task = body?.task;
  const hasKey = Boolean(process.env.GEMINI_API_KEY);

  // ---- 사진 기반 작업 ----
  if (task === 'space' || task === 'register') {
    const v = validateImages(body.images, task === 'space' ? 3 : 4);
    if (v.error) return badRequest(v.error);
    if (!v.images.length) return badRequest('사진을 한 장 이상 올려 주세요.');
    const purpose = PURPOSES.includes(body.purpose) ? body.purpose : '공방';
    if (task === 'space' && body.purpose && !PURPOSES.includes(body.purpose)) return badRequest('활용 방식이 올바르지 않아요.');
    const labels = v.images.map(i => i.label);

    if (!hasKey) return Response.json({ demo: true, result: task === 'space' ? DEMO.space(purpose) : DEMO.register() });

    const system = task === 'space'
      ? spacePrompt({ purpose, labels, listing: str(body.listing, 300) })
      : registerPrompt({ labels });
    const out = await callGemini({ system, json: true, contents: [{ role: 'user', parts: [{ text: '사진을 분석해 JSON으로 답해 주세요.' }, ...imageParts(v.images)] }] });
    if (out.error) return Response.json({ error: out.error }, { status: out.status });
    const parsed = parseJson(out.text);
    if (!parsed) return Response.json({ error: '분석 결과를 읽지 못했어요. 다시 시도해 주세요.' }, { status: 502 });
    return Response.json({ demo: false, result: NORMALIZE[task](parsed) });
  }

  // ---- 창업 설계 ----
  if (task === 'plan') {
    const c = body.conditions || {};
    const cond = {
      industries: strs(c.industries, 7, 20), budget: str(c.budget, 40), dong: str(c.dong, 20),
      spaceTypes: strs(c.spaceTypes, 4, 10), staff: str(c.staff, 20), experience: str(c.experience, 300),
      resources: strs(c.resources, 4, 20), concept: str(c.concept, 120),
    };
    if (!hasKey) return Response.json({ demo: true, result: DEMO.plan(cond) });
    const out = await callGemini({ system: planPrompt(cond), json: true, contents: [{ role: 'user', parts: [{ text: '조건에 맞는 창업 설계를 JSON으로 답해 주세요.' }] }] });
    if (out.error) return Response.json({ error: out.error }, { status: out.status });
    const parsed = parseJson(out.text);
    if (!parsed) return Response.json({ error: '결과를 읽지 못했어요. 다시 시도해 주세요.' }, { status: 502 });
    return Response.json({ demo: false, result: NORMALIZE.plan(parsed) });
  }

  // ---- 매물 문의 질문 (공간 탐정) ----
  if (task === 'questions') {
    const purpose = PURPOSES.includes(body.purpose) ? body.purpose : '공방';
    const listing = str(body.listing, 400);
    if (!listing) return badRequest('매물 정보가 없어요.');
    if (!hasKey) return Response.json({ demo: true, result: DEMO.questions(purpose) });
    const out = await callGemini({ system: questionsPrompt({ listing, purpose }), json: true, contents: [{ role: 'user', parts: [{ text: '문의 질문을 JSON으로 만들어 주세요.' }] }] });
    if (out.error) return Response.json({ error: out.error }, { status: out.status });
    const parsed = parseJson(out.text);
    if (!parsed) return Response.json({ error: '결과를 읽지 못했어요. 다시 시도해 주세요.' }, { status: 502 });
    return Response.json({ demo: false, result: NORMALIZE.questions(parsed) });
  }

  // ---- AI 상담 채팅 ----
  if (task === 'chat') {
    const history = arr(body.messages, 12)
      .map(m => ({ role: m?.role === 'model' ? 'model' : 'user', text: str(m?.text, 1000) }))
      .filter(m => m.text);
    if (!history.length || history[history.length - 1].role !== 'user') return badRequest('메시지를 입력해 주세요.');
    let img = null;
    if (body.image) {
      const v = validateImages([body.image], 1);
      if (v.error) return badRequest(v.error);
      img = v.images[0];
    }
    if (!hasKey) return Response.json({ demo: true, text: DEMO.chat(Boolean(img)) });
    const contents = history.map((m, i) => ({
      role: m.role,
      parts: i === history.length - 1 && img ? [{ text: m.text }, { inline_data: { mime_type: img.mimeType, data: img.data } }] : [{ text: m.text }],
    }));
    const out = await callGemini({ system: chatSystem(), json: false, contents });
    if (out.error) return Response.json({ error: out.error }, { status: out.status });
    return Response.json({ demo: false, text: out.text.slice(0, 2000) });
  }

  return badRequest('알 수 없는 요청이에요.');
}

export function GET() {
  return Response.json({ ok: true, message: 'POST 요청만 받아요.', ai: Boolean(process.env.GEMINI_API_KEY) ? '연결됨' : '시연용 모드 (API 키 없음)' });
}
