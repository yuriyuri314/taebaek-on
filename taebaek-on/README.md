# 태백 on

태백의 빈집·유휴공간과 청년 창업을 AI로 연결하는 모바일 웹앱 (Next.js + Gemini API)

## 화면 구성 (와이어프레임 14장 + 신규 1장)

| 경로 | 화면 |
|---|---|
| `/` | 01 로그인 (시연용 — 모든 버튼이 둘러보기로 이동) |
| `/home` | 02 홈 |
| `/map` | 03 지도·필터 / 04 지도 핀 선택 |
| `/list` | 05 리스트 |
| `/listing/[id]` | 06 매물 상세 + **AI 공간 탐정(문의 질문 생성)** |
| `/ai` | 07 **사진으로 시작 = AI 공간 살펴보기(신규)** / 08 조건으로 시작 = 창업 설계 / 10 상권 분석 입력 |
| `/ai/space-result` | **신규 결과 화면** — 사진에서 본 단서 · 두 번째 삶 A/B/C · 직접 확인할 것 |
| `/ai/report` | 09 창업 분석 리포트 (비교할 3가지 길 + 일주일 실험) |
| `/ai/market` | 11 상권 분석 리포트 |
| `/chat` | 12 AI 창업 상담 (사진으로 질문 가능) |
| `/my` | 13 마이페이지 |
| `/register` | 14 빈 공간 등록 (AI 등록 초안 + 촬영 미션) |
| `/register/done` | 15 등록 완료 |

- 매물·공고·상권 수치는 모두 `lib/data.js`의 **시연용 데이터**이며 화면에 표시됩니다.
- 찜·최근 본 매물·등록한 공간·저장한 리포트는 **사용자 기기 브라우저에만** 저장됩니다 (서버 DB 없음).

## AI 연결 (Gemini)

`app/api/ai/route.js` 하나가 모든 AI 기능을 처리합니다: `space`(공간 살펴보기), `register`(등록 초안), `plan`(창업 설계), `questions`(문의 질문), `chat`(상담).

- **API 키가 없으면** 시연용 예시 결과를 돌려줍니다 (화면에 노란 안내 표시).
- 키는 **Vercel 환경변수에만** 넣습니다. 코드·GitHub에 넣지 마세요.

| 이름 | 값 |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio에서 발급한 키 |
| `GEMINI_MODEL` | (선택) 이미지 입력이 되는 모델 이름. 비우면 `gemini-flash-latest` |

## 배포 (Vercel)

1. 이 폴더를 GitHub 저장소에 올립니다 (`node_modules`, `.next`는 올리지 않음).
2. vercel.com → Add New → Project → 저장소 Import (Framework: Next.js 자동 인식).
3. Environment Variables에 `GEMINI_API_KEY` 추가 → Deploy.
4. 키를 나중에 넣었다면 Deployments에서 **Redeploy**.
5. 확인: `https://프로젝트주소/api/ai` 를 열면 `"ai":"연결됨"`이 보여야 합니다.

## 로컬 실행 (선택)

```bash
npm install
npm run dev
# http://localhost:3000
```
