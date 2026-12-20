// 태백 on AI 서버 — 앱이 보낸 조건을 Gemini에 전달하고, 결과를 검증해 돌려준다.
// API 키는 Vercel 환경변수(GEMINI_API_KEY)에만 둔다. 키가 없으면 '시연용 예시 결과'를 돌려준다.

import { LISTINGS, LOCAL_RESOURCES, priceText } from '@/lib/data';

export const runtime = 'nodejs';
export const maxDuration = 60;

const CATEGORIES = ['요식', '뷰티', '패션', '일반사무', '의료건강', '제조업', '숙박', '유통', '교육', '건설'];
const BUDGETS = ['1,000만원 미만', '1,000만원 ~ 3,000만원', '3,000만원 ~ 5,000만원', '5,000만원 ~ 1억원', '1억원 이상'];
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const USES = ['근린생활시설', '업무시설', '주거시설', '판매시설', '숙박시설'];
const OPTION_NAMES = ['냉난방', '주방', '화장실', '주차', '간판'];
const RESOURCE_TEXT = Object.entries(LOCAL_RESOURCES).map(([k, v]) => `${k}: ${v.join(', ')}`).join(' / ');

const BASE_RULES = `
[규칙]
- 한국어로, 짧고 쉬운 문장으로 쓴다.
- 태백 지역 자원은 다음 목록 안에서만 언급한다: ${RESOURCE_TEXT}
- 실존 인물, 실제 업체명, 실제 지원사업명을 지어내지 않는다.
- 숫자는 입력 조건에 근거한 대략적인 참고용 추정치로만 제시하고, 확정적으로 단정하지 않는다.`;

function planPrompt(c) {
  return `당신은 태백에서 창업을 준비하는 청년을 돕는 '태백이 AI' 창업 설계 조력자다.
사용자 조건: 관심 분야 ${c.categories.join(', ') || '미정'} / 준비한 예산 ${c.budget || '미입력'} / 자세한 설명: ${c.detail || '없음'}.
아래 JSON 형식으로만 답하라.
{
 "title": "추천 창업 아이템 이름 (15자 이내, 예: 태백 로컬 디저트 카페)",
 "subtitle": "추천 이유 한 줄 (25자 이내, 예: 제조업 관심사를 반영한 맞춤 창업안)",
 "fit": 0~100 사이 정수 (조건과의 적합도, 참고용),
 "initial_cost": 만원 단위 정수 (예산 범위 안의 예상 초기 비용, 참고용),
 "monthly_sales": 만원 단위 정수 (보수적으로 잡은 예상 월 매출, 참고용),
 "cost_items": [{"item": "인테리어|설비·집기|초기 운영비", "amount": 만원 단위 정수}],  // 정확히 3개, 합계는 initial_cost와 같게
 "resource_ideas": ["지역 자원과 연계한 아이디어 한 문장 (30자 이내)"]  // 정확히 2개
}
${BASE_RULES}`;
}

function marketPrompt(dong, stats) {
  return `당신은 태백 상권을 설명하는 '태백이 AI'다. ${dong} 상권의 시연용 지표: ${JSON.stringify(stats)}.
이 지표를 해석해, 이 동네에서 창업하려는 청년에게 가장 중요한 특징을 한 문장(45자 안팎)으로 요약하라.
- 숫자를 그대로 나열하지 말고, 그 숫자가 창업자에게 어떤 기회나 주의점인지를 말한다.
- 이 동네에서 가장 두드러진 지표 한두 개를 중심으로 쓴다. 동네마다 지표가 다르니 결론도 그 지표에 맞게 달라야 한다.
  (예: 외지 방문객 비율이 높으면 관광객, 낮으면 동네 주민·생활 수요 / 임대료가 평균보다 크게 낮으면 초기 비용 / 특정 업종 점포가 많으면 경쟁, 적으면 틈새 / 유동인구가 줄면 주의점)
- 필요하면 어울리는 업종 방향을 짧게 덧붙인다.
- 지표에 없는 사실(지명, 행사, 수치)은 만들지 않는다. "~이에요/~해요" 존댓말로 끝낸다.
나쁜 예: "OO동은 유동인구 12,480명, 외지방문객 41%의 상권입니다." (숫자만 나열)
JSON 형식으로만 답하라: {"summary": "..."}`;
}

function chatSystem() {
  const listingText = LISTINGS.map(l => `[매물:${l.id}] ${l.dong} ${l.use} ${l.floor}층 ${l.area}㎡ ${priceText(l)}`).join('\n');
  return `당신은 '태백 on' 앱의 AI 창업 상담사 '태백이'다. 태백에서 빈 공간을 활용해 창업하려는 청년을 돕는다.
앱에 등록된 시연용 매물 목록:
${listingText}
- 매물을 추천할 때는 위 목록에서만 고르고 [매물:번호] 형식으로 표시한다.
- 지원금·상권 수치·임대 시세 질문에는 숫자를 지어내지 말고, 확인할 곳(태백시청 공고, 앱의 상권 분석, 중개사)을 안내한다.
- 친근한 존댓말로, 3~5문장 이내로 간결하게 답한다. 마크다운 기호(#, **)는 쓰지 않는다.
- 필요하면 되묻는 질문으로 대화를 이어간다.
${BASE_RULES}`;
}

// ---------------- 시연용 예시 결과 (API 키가 없을 때) ----------------
// AI가 답하지 못할 때(키 없음·무료 한도 초과·구글 혼잡) 보여줄 업종별 예시 리포트
// [제목, 부제, 비용 항목 3개와 비율, 월 매출(만원, 예산 3천만 원 기준), 적합도, 태백 지역 자원 아이디어 2개]
const DEMO_PLANS = {
  요식: ['태백 로컬 디저트 카페', '관광객과 주민이 함께 찾는 고원 디저트 카페', [['인테리어', .5], ['주방 설비', .3], ['초기 운영비', .2]], 720, 92,
    ['황지연못 관광 동선과 연계한 태백산 디저트 패키지', '고랭지 농가의 배추·감자를 활용한 계절 한정 메뉴']],
  뷰티: ['소규모 예약제 네일·뷰티숍', '1인 운영으로 고정비를 낮춘 예약제 뷰티숍', [['인테리어', .45], ['시술 장비', .35], ['초기 운영비', .2]], 560, 88,
    ['태백산 눈축제 기간 관광객 대상 시즌 이벤트', '고원 약초를 활용한 지역 특화 케어 메뉴']],
  패션: ['탄광 감성 빈티지 셀렉트숍', '탄광 도시의 이야기를 담은 빈티지 편집숍', [['인테리어', .4], ['초기 재고', .4], ['초기 운영비', .2]], 610, 85,
    ['탄광 작업복을 재해석한 태백 한정 굿즈', '철암탄광역사촌 방문객을 겨냥한 팝업 전시']],
  일반사무: ['청년 공유 오피스 & 창업 라운지', '원격 근무자와 지역 창업가를 잇는 작은 사무 공간', [['인테리어', .45], ['사무 집기', .35], ['초기 운영비', .2]], 480, 84,
    ['태백 워케이션 참가자 대상 단기 이용권', '지역 청년 창업 모임·교육 공간 대관']],
  의료건강: ['고원 트레킹 회복 스트레칭 센터', '고지대 환경을 살린 소규모 운동·회복 공간', [['인테리어', .4], ['운동 기구', .4], ['초기 운영비', .2]], 640, 86,
    ['태백산·매봉산 트레킹 전후 회복 프로그램', '고원 도시의 맑은 공기를 내세운 웰니스 클래스']],
  제조업: ['태백 수제 잼·청 공방', '지역 농산물로 만드는 소량 수제 식품 공방', [['작업장 설비', .5], ['포장·디자인', .25], ['초기 운영비', .25]], 650, 87,
    ['고랭지 농가와 계약한 제철 원료 수제 청', '태백 관광지 기념품숍 납품용 선물 세트']],
  숙박: ['태백산 트레킹 게스트하우스', '등산객과 겨울 여행객을 위한 아늑한 게스트하우스', [['리모델링', .55], ['침구·비품', .25], ['초기 운영비', .2]], 830, 90,
    ['태백산 일출 산행 픽업과 연계한 숙박 패키지', '눈축제 시즌 단체 여행객 대상 특가']],
  유통: ['태백 로컬 푸드 편집숍', '지역 농산물과 특산품을 모은 작은 상점', [['인테리어', .35], ['초기 재고', .45], ['초기 운영비', .2]], 700, 86,
    ['고랭지 채소 정기 꾸러미 판매', '관광객 대상 태백 특산품 선물 코너']],
  교육: ['주말 원데이 공예 클래스', '관광객과 주민이 함께하는 체험형 공방 클래스', [['인테리어', .4], ['재료·도구', .35], ['초기 운영비', .25]], 520, 89,
    ['석탄을 모티브로 한 블랙 도자기 원데이 클래스', '지역 아동 대상 주말 창작 교실']],
  건설: ['빈집 리모델링 소규모 시공 스튜디오', '태백의 빈 공간을 고쳐 쓰는 소규모 인테리어 시공', [['장비·공구', .45], ['차량·운반', .3], ['초기 운영비', .25]], 750, 83,
    ['빈 점포를 창업 공간으로 바꾸는 리모델링 패키지', '노후 주택 단열·보수 서비스']],
};
const BUDGET_COST = { '1,000만원 미만': 850, '1,000만원 ~ 3,000만원': 2000, '3,000만원 ~ 5,000만원': 3800, '5,000만원 ~ 1억원': 6500, '1억원 이상': 11000 };

const DEMO = {
  plan: c => {
    const cat = c.categories[0] || '요식';
    const [title, subtitle, items, sales, fit, ideas] = DEMO_PLANS[cat] || DEMO_PLANS.요식;
    const total = BUDGET_COST[c.budget] || 1870;
    const cost_items = items.map(([item, ratio]) => ({ item, amount: Math.round(total * ratio / 10) * 10 }));
    const initial_cost = cost_items.reduce((a, x) => a + x.amount, 0);
    const monthly_sales = Math.round(sales * Math.min(1.6, Math.max(0.6, Math.sqrt(total / 2000))) / 10) * 10;
    return { title, subtitle, fit, initial_cost, monthly_sales, cost_items, resource_ideas: ideas };
  },
  chat: () => '좋아요! 혹시 생각해 두신 창업 지역이 있으신가요?\n아직 정하지 않으셨다면 업종에 맞는 지역부터 추천해 드릴게요!\n\n(API 키가 설정되지 않아 시연용 예시 답변을 보여드리고 있어요)',
  // 구글 AI가 답하지 못할 때 채팅 예시 답변 (앱 안에서 바로 해볼 수 있는 길을 안내)
  chatBusy: () => '지금 AI 사용량이 많아 잠시 예시 답변을 드려요.\n창업 준비는 관심 업종과 예산을 정하는 것부터 시작해 보세요. AI 탭의 ‘창업 설계’에서 업종과 예산을 고르면 맞춤 리포트를, ‘상권 분석’에서는 동네별 유동인구와 임대료를 볼 수 있어요.\n잠시 후 다시 물어보시면 자세히 답해 드릴게요!',
};

// ---------------- 공통 유틸 ----------------
const str = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const arr = (v, n = 5) => (Array.isArray(v) ? v.slice(0, n) : []);
const int = (v, min, max, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d; };

function normPlan(d, fallback) {
  const costs = arr(d.cost_items, 3).map(c => ({ item: str(c?.item, 12), amount: int(c?.amount, 0, 100000, 0) })).filter(c => c.item);
  const initial = int(d.initial_cost, 0, 200000, costs.reduce((a, c) => a + c.amount, 0));
  return {
    title: str(d.title, 24) || fallback.title,
    subtitle: str(d.subtitle, 40) || fallback.subtitle,
    fit: int(d.fit, 0, 100, fallback.fit),
    initial_cost: initial,
    monthly_sales: int(d.monthly_sales, 0, 100000, fallback.monthly_sales),
    cost_items: costs.length === 3 ? costs : fallback.cost_items,
    resource_ideas: (arr(d.resource_ideas, 2).map(x => str(x, 50)).filter(Boolean).length === 2) ? arr(d.resource_ideas, 2).map(x => str(x, 50)) : fallback.resource_ideas,
  };
}

function badRequest(msg) {
  return Response.json({ error: msg }, { status: 400 });
}

async function callGemini({ system, contents, json, speed = 'fast' }) {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const body = (fast) => JSON.stringify({
    system_instruction: { parts: [{ text: system }] },
    contents,
    generationConfig: {
      temperature: 0.7,
      ...(json ? { responseMimeType: 'application/json' } : {}),
      // 빠른 응답을 위해 생각 단계를 줄임 (Gemini 3 이상)
      ...(fast ? { thinkingConfig: { thinkingLevel: 'low' } } : {}),
    },
  });
  // 한 번 시도할 때마다 제한 시간을 따로 둠 (구글 쪽이 붐비면 응답이 멈추기도 해서)
  const ctrls = new Set();
  async function attempt(m, ms) {
    const ctrl = new AbortController();
    ctrls.add(ctrl);
    const timer = setTimeout(() => ctrl.abort(), ms);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`;
    const opts = (fast) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: body(fast), signal: ctrl.signal });
    try {
      let res = await fetch(url, opts(true));
      if (res.status === 400) res = await fetch(url, opts(false));
      const raw = await res.text();
      return { status: res.status, raw };
    } catch (e) {
      return { status: e?.name === 'AbortError' ? 504 : 502, raw: String(e?.name || e) };
    } finally {
      clearTimeout(timer);
      ctrls.delete(ctrl);
    }
  }

  // 항상 기본 모델에게 먼저 물어 답의 품질을 지키고,
  // 오류가 나면 바로 / 답이 늦으면 hedgeMs 뒤에 가벼운 모델을 함께 출발시켜 먼저 온 답을 씀
  // (짧은 답인 상권 요약·채팅은 3초, 긴 답인 창업 리포트·사진 분석은 7초 기다림)
  const LITE = 'gemini-flash-lite-latest';
  const plan = speed === 'fast'
    ? { list: [[model, 12000], [LITE, 9000], [LITE, 8000]], hedgeMs: 3000, deadlineMs: 9000 }
    : { list: [[model, 16000], [LITE, 13000], [LITE, 10000]], hedgeMs: 7000, deadlineMs: 13000 };
  // 전체 대기 상한: 이 시간이 지나도 답이 없으면 기다림을 멈추고 예시 결과로 넘어감
  const RETRY = [404, 429, 500, 502, 503, 504];
  const started = Date.now();
  const r = await new Promise(resolve => {
    let i = 0, pending = 0, done = false, last = { status: 502, raw: 'no attempt' };
    const finish = (res) => { if (done) return; done = true; clearTimeout(deadline); ctrls.forEach(c => c.abort()); resolve(res); };
    const deadline = setTimeout(() => {
      console.log(`[ai] ${speed} deadline ${plan.deadlineMs}ms`);
      finish({ status: 504, raw: 'deadline' });
    }, plan.deadlineMs);
    const launch = () => {
      if (done) return;
      if (i >= plan.list.length) { if (!pending) finish(last); return; }
      const [m, ms] = plan.list[i++];
      pending++;
      const hedge = setTimeout(launch, plan.hedgeMs);
      attempt(m, ms).then(res => {
        pending--;
        clearTimeout(hedge);
        if (done) return;
        const ok = res.status >= 200 && res.status < 300;
        console.log(`[ai] ${speed} model=${m} status=${res.status} ms=${Date.now() - started}${ok ? '' : ' ' + res.raw.replace(/\s+/g, ' ').slice(0, 160)}`);
        if (ok || !RETRY.includes(res.status)) return finish(res);
        last = res;
        launch();
      });
    };
    launch();
  });
  const st = r.status;
  if (st === 504) return { error: 'AI 응답이 늦어지고 있어요. 다시 시도해 주세요.', status: 504 };
  if (st === 500 || st === 503) return { error: 'AI가 지금 붐비고 있어요. 잠시 후 다시 시도해 주세요.', status: 503 };
  if (st === 429) return { error: '무료 사용량 한도에 도달했어요. 잠시 후 다시 시도해 주세요.', status: 429 };
  if (st === 404) return { error: `AI 모델(${model})을 찾을 수 없어요. Vercel의 GEMINI_MODEL 값을 확인해 주세요.`, status: 502 };
  if (st === 400 || st === 403) return { error: 'AI 연결 설정(API 키·모델)을 확인해 주세요.', status: 502 };
  if (st < 200 || st >= 300) return { error: 'AI 서비스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.', status: 502 };
  let data;
  try { data = JSON.parse(r.raw); } catch { return { error: '결과를 읽지 못했어요. 다시 시도해 주세요.', status: 502 }; }
  const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
  if (!text) return { error: '결과가 비어 있어요. 다시 시도해 주세요.', status: 502 };
  return { text };
}

function parseJson(text) {
  try { return JSON.parse(text); } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]); } catch { /* ignore */ } }
    return null;
  }
}

function spacePrompt(info) {
  return `당신은 태백의 빈 공간을 청년 창업 공간으로 등록하도록 돕는 '태백이 AI'다.
등록자가 올린 공간 사진${info ? `과 정보(${info})` : ''}를 보고 아래 JSON 형식으로만 답하라.
{
 "use": "${USES.join('|')}" 중 사진에 가장 가까운 건물용도 하나,
 "summary": "공간의 특징을 한 문장으로 (40자 이내, 예: 통창으로 햇빛이 잘 드는 1층 상가 공간이에요)",
 "recommend": ["${CATEGORIES.join('|')}" 중 이 공간에 어울리는 창업 분야 2개],
 "options": ["${OPTION_NAMES.join('|')}" 중 사진에서 확인되는 것만]
}
${BASE_RULES}
- 사진에서 보이지 않는 것은 추측하지 않는다. 사람 얼굴·차량 번호 등 개인정보는 언급하지 않는다.`;
}

function normSpace(p, demo) {
  const recommend = arr(p?.recommend, 4).filter(x => CATEGORIES.includes(x)).slice(0, 2);
  return {
    use: USES.includes(p?.use) ? p.use : demo.use,
    summary: str(p?.summary, 60) || demo.summary,
    recommend: recommend.length ? recommend : demo.recommend,
    options: arr(p?.options, 5).filter(x => OPTION_NAMES.includes(x)),
  };
}

// ---------------- 핸들러 ----------------
export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return badRequest('요청 형식이 올바르지 않아요.'); }
  const task = body?.task;
  const hasKey = Boolean(process.env.GEMINI_API_KEY);

  // ---- 창업 설계 리포트 ----
  if (task === 'plan') {
    const c = body.conditions || {};
    const cond = {
      categories: arr(c.categories, 10).filter(x => CATEGORIES.includes(x)),
      budget: BUDGETS.includes(c.budget) ? c.budget : '',
      detail: str(c.detail, 500),
    };
    const demo = DEMO.plan(cond);
    if (!hasKey) return Response.json({ demo: true, result: demo });
    const out = await callGemini({ speed: 'quality', system: planPrompt(cond), json: true, contents: [{ role: 'user', parts: [{ text: '조건에 맞는 창업 리포트를 JSON으로 답해 주세요.' }] }] });
    // AI가 답하지 못하면(무료 한도 초과·혼잡·시간 초과) 오류 대신 업종별 예시 리포트를 보여줌
    if (out.error) return Response.json({ demo: true, fallback: true, result: demo, warn: out.error });
    const parsed = parseJson(out.text);
    if (!parsed) return Response.json({ demo: true, fallback: true, result: demo, warn: '결과를 읽지 못했어요.' });
    return Response.json({ demo: false, result: normPlan(parsed, demo) });
  }

  // ---- 상권 한 줄 요약 ----
  if (task === 'market') {
    const dong = str(body.dong, 20);
    const stats = body.stats && typeof body.stats === 'object' ? body.stats : {};
    if (!dong) return badRequest('동네를 입력해 주세요.');
    if (!hasKey) return Response.json({ demo: true, summary: str(body.fallback, 120) });
    const out = await callGemini({ system: marketPrompt(dong, stats), json: true, contents: [{ role: 'user', parts: [{ text: '요약해 주세요.' }] }] });
    if (out.error) return Response.json({ demo: true, summary: str(body.fallback, 120), warn: out.error });
    const parsed = parseJson(out.text);
    return Response.json({ demo: false, summary: str(parsed?.summary, 120) || str(body.fallback, 120) });
  }

  // ---- AI 상담 채팅 ----
  if (task === 'chat') {
    const history = arr(body.messages, 12)
      .map(m => ({ role: m?.role === 'model' ? 'model' : 'user', text: str(m?.text, 1000) }))
      .filter(m => m.text);
    if (!history.length || history[history.length - 1].role !== 'user') return badRequest('메시지를 입력해 주세요.');
    // 첫 메시지는 user여야 해서 앞쪽 model 메시지는 제외
    while (history.length && history[0].role === 'model') history.shift();
    let img = null;
    if (body.image) {
      const i = body.image;
      if (typeof i.data !== 'string' || !IMAGE_TYPES.includes(i.mimeType) || i.data.length > 1_400_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(i.data)) return badRequest('사진 형식이 올바르지 않아요.');
      img = i;
    }
    if (!hasKey) return Response.json({ demo: true, text: DEMO.chat() });
    const contents = history.map((m, idx) => ({
      role: m.role,
      parts: idx === history.length - 1 && img ? [{ text: m.text }, { inline_data: { mime_type: img.mimeType, data: img.data } }] : [{ text: m.text }],
    }));
    const out = await callGemini({ system: chatSystem(), json: false, contents });
    if (out.error) return Response.json({ demo: true, fallback: true, text: DEMO.chatBusy(), warn: out.error });
    return Response.json({ demo: false, text: out.text.slice(0, 2000) });
  }

  // ---- 빈 공간 사진 분석 ----
  if (task === 'space') {
    const imgs = arr(body.images, 3);
    if (!imgs.length) return badRequest('공간 사진을 한 장 이상 올려 주세요.');
    for (const i of imgs) {
      if (typeof i?.data !== 'string' || !IMAGE_TYPES.includes(i.mimeType) || i.data.length > 1_400_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(i.data)) return badRequest('사진 형식이 올바르지 않아요.');
    }
    const info = str(body.info, 200);
    const demo = { use: '근린생활시설', summary: '창업 공간으로 활용하기 좋은 상가 공간이에요.', recommend: ['요식', '뷰티'], options: [] };
    if (!hasKey) return Response.json({ demo: true, result: demo });
    const parts = [{ text: '이 공간 사진을 분석해 JSON으로 답해 주세요.' }, ...imgs.map(i => ({ inline_data: { mime_type: i.mimeType, data: i.data } }))];
    const out = await callGemini({ speed: 'quality', system: spacePrompt(info), json: true, contents: [{ role: 'user', parts }] });
    if (out.error) return Response.json({ demo: true, fallback: true, result: demo, warn: out.error });
    const parsed = parseJson(out.text);
    if (!parsed) return Response.json({ demo: true, fallback: true, result: demo, warn: '분석 결과를 읽지 못했어요.' });
    return Response.json({ demo: false, result: normSpace(parsed, demo) });
  }

  return badRequest('알 수 없는 요청이에요.');
}

export function GET() {
  return Response.json({ ok: true, message: 'POST 요청만 받아요.', ai: process.env.GEMINI_API_KEY ? '연결됨' : '시연용 모드 (API 키 없음)' });
}
