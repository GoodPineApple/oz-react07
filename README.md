# DAY 51 · Middleware 및 API 설계

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day51 https://github.com/GoodPineApple/oz-react07.git day51
```

오늘 쓰는 것은 `day51/study-blog-api` 입니다(장표 7장). 앞 수업의 폴더도 함께 들어 있습니다.

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/app.js` | 서버 — X-Powered-By 빼기, 미들웨어 ① 요청 로그 · ② CORS · ③ JSON 읽기(10kb), ④ GET /, ⑤ 글 라우터 연결, ⑥ 없는 주소 404, ⑦ 오류 처리, 포트 8080 (장표 11 · 18 · 21~23 · 37 · 39장) |
| `study-blog-api/middlewares/logger.js` | 요청 로깅 미들웨어 — 요청마다 메서드 · 주소 · 상태 코드 · 걸린 시간 (13 · 41장) |
| `study-blog-api/routes/posts.js` | 글 라우터 — GET /posts · GET /posts/:slug · POST /posts · PATCH /posts/:slug · DELETE /posts/:slug (32~36 · 40 · 41장) |
| `study-blog-api/data/posts.json` | DAY 43의 posts.json 그대로 — 서버를 켤 때 한 번 읽어 배열로 둠 |
| `study-blog-api/new-post.json` | POST로 보낼 넷째 글 — DAY 50과 같은 파일 (34장) |
| `study-blog-api/edit-post.json` | PATCH로 보낼 새 제목 「Context API — 전역 상태」 (35장) |
| `study-blog-api/big-post.json` | 10kb가 넘는 글(요약에 「가」를 4,000번 — 12,095바이트) — 본문 크기 제한 (22장) |
| `study-blog-api/package.json` | DAY 50과 같고 dependencies에 cors가 더해짐 — express · cors, scripts start · dev (7장) |

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS.
2. **패키지 받기(처음 한 번)** — 터미널에서 `cd study-blog-api` → `npm install`. package-lock.json에 적힌 express 5.3.0 · cors 2.8.6과 함께 쓰는 패키지를 받습니다(「added 67 packages」).
3. **켜기** — `npm run dev`(저장하면 다시 켜짐) 또는 `npm start`. `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것이고, 그 뒤로 요청마다 이 터미널에 `GET /posts 200 1ms` 같은 줄이 찍힙니다.
4. **공부 노트(CORS를 볼 때만)** — DAY 42의 study-blog 폴더에서 `npm run dev`(http://localhost:3000). 페이지를 열고 개발자 도구의 Console에서 fetch를 칩니다.
5. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다. Windows PowerShell 5.1에서는 `curl.exe`로 칩니다(DAY 50과 같음). 본문은 파일로 보내고 `-d "@파일"`처럼 따옴표로 감쌉니다.

## 돌리는 차례

study-blog-api 폴더에서 켠 뒤, 새 터미널에서 차례로 칩니다 — ④에서 넣은 글을 ⑦에서 고치고 ⑧에서 지우므로 같은 서버에서 이어서 칩니다(서버를 다시 켜면 posts.json의 글 셋부터 다시 시작).

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i http://localhost:8080/posts` | 200 OK — `{"data":[…]}` 글 셋, 헤더에 X-Powered-By가 없고 `Access-Control-Allow-Origin: http://localhost:3000` (21 · 29장) |
| ② `curl -i "http://localhost:8080/posts?q=use"` | 200 OK — 제목에 use가 든 글 둘(use-state · use-effect) (33장) |
| ③ `curl -i http://localhost:8080/posts/no-such` | 404 Not Found — `{"error":{"message":"글을 찾을 수 없습니다"}}` (29 · 33장) |
| ④ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@new-post.json"` | 201 Created — id 4가 붙은 context-api (34장) |
| ⑤ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"error":{"message":"slug와 title이 필요합니다"}}` (34장) |
| ⑥ `curl -i -X POST http://localhost:8080/posts -d "@new-post.json"` | 400 Bad Request — Content-Type이 없어 express.json이 읽지 않음 (12장) |
| ⑦ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Content-Type: application/json" -d "@edit-post.json"` | 200 OK — 제목이 「Context API — 전역 상태」 (35장) |
| ⑧ `curl -i -X DELETE http://localhost:8080/posts/context-api` | 204 No Content — 본문 없음 (36장) |
| ⑨ `curl -i http://localhost:8080/posts/context-api` | 404 Not Found — 지운 글 (36장) |
| ⑩ `curl -i http://localhost:8080/post/use-state` | 404 Not Found — `{"error":{"message":"없는 주소입니다"}}` (37장) |
| ⑪ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@big-post.json"` | 413 Payload Too Large — `{"error":{"message":"request entity too large"}}` (22장) |
| ⑫ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "{slug: 'a'}"` | 400 Bad Request — JSON을 읽지 못한 오류의 메시지만, 스택은 서버 터미널에 (23장) |
| ⑬ `curl -i -H "Origin: http://localhost:3000" http://localhost:8080/posts` | 200 OK — `Access-Control-Allow-Origin: http://localhost:3000` · `Vary: Origin` (18장) |
| ⑭ `curl -i -X OPTIONS http://localhost:8080/posts/use-state -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: PATCH" -H "Access-Control-Request-Headers: content-type"` | 204 No Content — 브라우저가 보내는 사전 요청과 같은 요청, `Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE` (20장) |

공부 노트의 Console에서는 아래 한 줄을 칩니다(18 · 19 · 43장).

```js
fetch('http://localhost:8080/posts').then((res) => res.json()).then((body) => console.log(body));
```

- `http://localhost:3000`으로 연 페이지 — `{data: Array(3)}` (18장)
- `http://127.0.0.1:3000`으로 연 같은 페이지 — 「… has been blocked by CORS policy: The 'Access-Control-Allow-Origin' header has a value 'http://localhost:3000' that is not equal to the supplied origin. …」, 그런데 서버 터미널에는 `GET /posts 200`이 찍힘 (19장)
- 서버를 DAY 50의 study-blog-api로 바꿔 켜면 — 「… No 'Access-Control-Allow-Origin' header is present on the requested resource.」 (17장)

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `app.js` | 3 · 4 · 5 | `import cors from 'cors'` · `import logger from './middlewares/logger.js'` · `import postsRouter from './routes/posts.js'` (32 · 39장) |
| `app.js` | 11 | `app.disable('x-powered-by')` — 응답 헤더의 X-Powered-By: Express를 뺌 (21장) |
| `app.js` | 13~20 | `app.use`로 ① 요청 로그 · ② `cors({ origin: 'http://localhost:3000' })` · ③ `express.json({ limit: '10kb' })` — 등록한 순서대로 실행 (11 · 12 · 18 · 22장) |
| `app.js` | 22~25 | ④ `GET /` — 서버 확인도 `{ data: '공부 노트 API' }` (29장) |
| `app.js` | 27 · 28 | ⑤ `app.use('/posts', postsRouter)` — 라우터 안의 경로 앞에 /posts가 붙음 (32장) |
| `app.js` | 30~33 | ⑥ 없는 주소 — 맨 뒤의 미들웨어, 404와 `{ error: { message } }` (37장) |
| `app.js` | 35~41 | ⑦ 오류 처리 — 매개변수 넷 `(err, req, res, next)`, `console.error(err.stack)`, 500이면 메시지를 바꿈 (23 · 37장) |
| `middlewares/logger.js` | 3~11 | `res.on('finish', …)`에서 `req.method` · `req.originalUrl` · `res.statusCode` · 걸린 시간, 끝에서 `next()` (13장) |
| `routes/posts.js` | 5 · 8 | `express.Router()` · posts.json을 읽은 배열 (32장) |
| `routes/posts.js` | 10~24 | ① `router.get('/')` — `?q=`로 거르기, ② `router.get('/:slug')` — 없으면 404 (33장) |
| `routes/posts.js` | 26~43 | ③ `router.post('/')` — `req.body ?? {}`, slug · title이 없으면 400, `Math.max`로 겹치지 않는 id, 201 (34장) |
| `routes/posts.js` | 45~55 | ④ `router.patch('/:slug')` — 보낸 title · summary만 바꿈 (35장) |
| `routes/posts.js` | 57~65 | ⑤ `router.delete('/:slug')` — `findIndex` · `splice`, `res.status(204).end()` (36장) |
| `routes/posts.js` | 67 | `export default router` (32장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| curl이 끝나지 않음(`curl: (28) Operation timed out …`), 서버 터미널에도 아무것도 없음 | 미들웨어에서 응답도 보내지 않고 `next()`도 부르지 않음 — 응답하지 않는 미들웨어는 끝에서 `next()` (장표 10 · 44장) |
| POST가 400 `slug와 title이 필요합니다` — 본문을 보냈는데도 | curl에서 `-H "Content-Type: application/json"`을 빠뜨림(그러면 express.json이 읽지 않아 req.body가 undefined), 또는 app.js에서 `express.json` 줄을 글 라우터 뒤로 옮김 (12 · 44장) |
| 공부 노트 Console에 「… blocked by CORS policy …」 | 서버를 켜지 않았거나 DAY 50 서버를 켬(헤더 없음), 또는 페이지를 127.0.0.1로 엶 · origin 끝에 `/`를 붙임(`'http://localhost:3000/'` — 「… has a value 'http://localhost:3000/' that is not equal to the supplied origin.」) (17 · 19 · 44장) |
| curl로는 되는데 브라우저에서만 막힘 | CORS는 브라우저가 응답 헤더를 보고 막는 것 — curl은 CORS를 보지 않음. 서버 로그에 200이 있으면 요청은 서버까지 왔음 (19장) |
| 413 `request entity too large` | 본문이 10kb(10,240바이트)보다 큼 — `express.json({ limit: '10kb' })` (22장) |
| 오류가 났는데 HTML과 스택이 그대로 옴 | 오류 처리 미들웨어가 없거나 매개변수를 셋으로 적음 — 넷이어야 오류 처리 미들웨어로 쓰임 (23 · 37장) |
| 로그에 `GET /use-state 200`처럼 /posts가 빠져 찍힘 | 로그에 `req.url`을 씀 — 글 라우터 안에서는 /posts가 빠진 주소라 `req.originalUrl`을 씀 (13장 노트) |
| 지우고 넣은 글의 id가 겹침 | 글 수(`posts.length + 1`)로 번호를 정함 — 오늘 코드는 `Math.max(0, ...posts.map((p) => p.id)) + 1` (34장) |
| `Error: listen EADDRINUSE: address already in use :::8080` | DAY 50 서버나 다른 터미널의 서버가 8080을 쓰는 중 — 앞 서버를 Ctrl + C로 끔 (DAY 50) |

## 오늘의 예제 — 수업용으로 지은 것

- 글 셋은 DAY 43 posts.json 그대로이고, 넣고 고치고 지우는 넷째 글 「Context API — 함께 쓰는 값」 → 「Context API — 전역 상태」는 DAY 44 queries.sql ③ · ④, DAY 52 crud.js ③ · ④와 같은 값입니다.
- `no-such` · `post/use-state`(없는 글 · 틀린 주소), `big-post.json`의 「아주 긴 글」, `"{slug: 'a'}"`(따옴표 없는 키 — 틀린 JSON)는 오류를 보이려고 지은 값입니다.
- 응답 메시지(「글을 찾을 수 없습니다」 · 「slug와 title이 필요합니다」 · 「없는 주소입니다」 · 「서버에서 오류가 났습니다」)와 로그 줄의 모양은 수업용으로 정한 것입니다. 「request entity too large」와 JSON을 읽지 못했을 때의 메시지(「Expected property name or '}' in JSON at position 1 (line 1 column 2)」)는 Express(body-parser)와 Node.js가 만든 글입니다.
- 공부 노트(http://localhost:3000)는 DAY 42의 study-blog를 그대로 켠 것입니다 — 오늘은 Console에서 fetch를 쳐 볼 뿐, 공부 노트의 코드는 고치지 않습니다.
