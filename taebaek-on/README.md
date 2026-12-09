# 태백 on

태백의 빈집·유휴공간과 청년 창업을 AI로 연결하는 모바일 웹앱 (Next.js + Gemini API)

## 화면 구성 (Figma: 서비스디자인_2조)

| 경로 | Figma 프레임 |
|---|---|
| `/home` | 메인 (배너 → AI, 분야 → 지도 필터, 공고·동네소식 캐러셀) |
| `/home/notice/[id]` | 메인_공고상세 |
| `/home/news/[id]` | 메인_우리동네상세 |
| `/map` | 지도 + 필터 칩/패널(가격·면적·층수·건물용도) + 바텀시트 |
| `/list` | 리스트 (지도와 같은 필터) |
| `/listing/[id]` | 매물 상세페이지 (지도/리스트 중 열린 곳의 탭이 선택됨) |
| `/ai` | AI_창업설계 / AI_상권분석 (탭) |
| `/ai/report` | AI_창업설계_리포트 (Gemini) |
| `/ai/market` | AI_상권분석_리포트 (AI 한 줄 요약: Gemini) |
| `/ai/chat` | AI_채팅 (Gemini) |
| `/my`, `/my/likes` | 마이, 마이_찜한공간 |

- 매물·공고·상권 수치는 `lib/data.js`, `lib/content.js`, `lib/market.js`의 **시연용 데이터**입니다.
- 찜·최근 본 공간·저장한 리포트는 사용자 기기 브라우저에만 저장됩니다.
- 이미지(`public/img`)는 Figma에서 1배율로 추출해 고해상도 화면에서는 조금 흐릴 수 있어요. 원본 이미지로 교체하려면 같은 파일 이름으로 덮어쓰면 됩니다.

## AI 연결 (Gemini)

`app/api/ai/route.js`: `plan`(창업 리포트), `market`(상권 한 줄 요약), `chat`(상담).
API 키가 없으면 시연용 예시 결과를 돌려줍니다.

| Vercel 환경변수 | 값 |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio에서 발급한 키 |
| `GEMINI_MODEL` | (선택) 모델 이름. 비우면 `gemini-flash-latest` |

확인: `https://프로젝트주소/api/ai` → `"ai":"연결됨"`
