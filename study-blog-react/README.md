# study-blog-react

공부 노트 API(Express 서버)에 요청해 글 목록을 보여 주고, 제목을 검색하고 고치는 React(Vite · TypeScript) 화면입니다. (DAY 53 · 54)
DAY 53의 study-blog-api(MySQL)에도, DAY 54의 study-blog-mongo(MongoDB)에도 코드를 바꾸지 않고 그대로 붙습니다 — 두 서버의 주소와 응답 형식이 같기 때문입니다.

## 실행 방법

1. Express 서버를 먼저 켭니다 — study-blog-api(또는 study-blog-mongo) 폴더에서 `npm start` → `http://localhost:8080 에서 요청을 기다립니다`
2. 이 폴더에서 아래 두 명령을 칩니다(npm install은 처음 한 번)

```bash
npm install
npm run dev
```

3. 터미널에 나온 주소(http://localhost:3000/)를 브라우저로 엽니다.

`npm run dev`는 .ts · .tsx 파일의 타입 표시를 지워 브라우저에 줄 뿐 타입을 검사하지 않습니다. 타입 검사는 `npm run typecheck`로 따로 합니다 — 오류가 없으면 아무것도 찍지 않습니다.

Express 서버의 cors가 `http://localhost:3000`만 허락하므로(DAY 51), vite.config.ts에서 포트를 3000으로 정했습니다(`strictPort: true` — 3000을 다른 프로그램이 쓰고 있으면 다른 포트로 옮기지 않고 멈춤).
브라우저 주소는 터미널에 나온 `http://localhost:3000/` 그대로 엽니다 — 포트가 다른 주소(예: `http://localhost:3001`)는 다른 출처라 브라우저가 응답을 막습니다.

## 보내는 요청

| 화면에서 | 요청 | 받는 것 |
|---|---|---|
| 처음 열 때 | `GET /posts` | `{ data: [글…] }` |
| 「검색」 | `GET /posts?q=use` | 제목에 use가 든 글 |
| 「제목 고치기」 → 「저장」 | `PATCH /posts/use-state` 본문 `{"title":"…"}` | `{ data: 고친 글 }` |

화면이 쓰는 칸은 두 서버에 똑같이 있는 slug · title · date · summary뿐입니다 — 이 네 칸을 `src/types.ts`의 `interface Post`로 적었습니다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `src/types.ts` | 글의 타입 `interface Post` — slug · title · date · summary |
| `src/api.ts` | 요청 함수 — fetch로 보내고 `{ data }`에서 data를 꺼냄, 돌려줄 값의 타입 `Promise<Post[]>` · `Promise<Post>` |
| `src/App.tsx` | 글 목록 · 검색 — useEffect로 받음 |
| `src/PostItem.tsx` | 글 하나 — 제목 고치기(PATCH) |
| `vite.config.ts` | 개발 서버 포트 3000 |

## 명령어

| 명령어 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버(http://localhost:3000) |
| `npm run typecheck` | tsc로 타입 검사(`tsc -b`) — 오류가 없으면 아무것도 찍지 않음 |
| `npm run build` | 타입 검사 뒤 배포용 파일을 dist 폴더에(`tsc -b && vite build`) |
| `npm run lint` | oxlint로 코드 검사 |
