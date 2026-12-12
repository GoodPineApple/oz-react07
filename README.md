# DAY 57 · API 오류 처리 및 테스트

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day57 https://github.com/GoodPineApple/oz-react07.git day57
```

오늘 쓰는 것은 `day57/study-blog-api` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/errors.js` | 새 파일 — ① `httpError(status, message)` : 상태 코드를 붙인 오류, ② `toHttpError(err)` : express.json · multer의 오류를 상태 코드와 한국어 메시지로 (장표 16 · 19장) |
| `study-blog-api/app.js` | ① `app.use(morgan('dev'))`(요청 로그), ⑥ 없는 주소도 `throw httpError(404, …)`, ⑦ 오류 처리 — 실패 응답을 모두 여기서 (18 · 29장) |
| `study-blog-api/middlewares/limiter.js` | 새 파일 — 로그인 시도 제한 `loginLimiter`(15분 동안 실패 5번, 넘으면 429) (26장) |
| `study-blog-api/middlewares/auth.js` | requireAuth — 응답 대신 `throw unauthorized(…)`, 401 오류에 `WWW-Authenticate` 헤더를 담음 (20장) |
| `study-blog-api/routes/posts.js` · `users.js` · `auth.js` | 실패 응답을 모두 `throw httpError(…)`로(메시지는 DAY 56과 같음), auth.js ② 로그인에 `loginLimiter`를 붙임 (16 · 21 · 26 · 42장) |
| `study-blog-api/middlewares/upload.js` | fileFilter의 오류를 `cb(httpError(400, …))`로 — 나머지는 DAY 56 그대로 |
| `study-blog-api/package.json` | DAY 56의 패키지에 express-rate-limit · morgan이 더해짐 (8 · 43장) |
| `study-blog-api/study-blog-api.postman_collection.json` | Postman에서 불러올 컬렉션 — 정상 · 실패 케이스 요청 열다섯과 pm.test 검사 (36 · 37장) |
| `study-blog-api/big-post.json` | DAY 51과 같은 파일 — 요약에 「가」를 4,000번 넣은 12,095바이트 글, 10kb를 넘어 413을 볼 때 씀 |
| `study-blog-api/db.js` · `models.js` · `auth.sql` · `cover.sql` · `.env.example` · `.gitignore` · `cover.png` · `cover.jpg` · `big.png` · `fake.png` · `signup.json` · `login.json` · `wrong-login.json` · `new-post.json` · `edit-post.json` | DAY 56 판 그대로 |
| (지운 파일) `middlewares/logger.js` | DAY 51의 요청 로그 미들웨어 — 같은 일을 morgan이 함 (29장) |

`node_modules` · `.env` · `uploads`는 들어 있지 않습니다.

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS.
2. **TiDB Cloud** — DAY 56까지 쓴 study_blog 그대로(DAY 43 `study_blog.sql` → DAY 44 `blog_users.sql` → DAY 55 `auth.sql` → DAY 56 `cover.sql`). 오늘 새로 실행할 SQL은 없습니다.
3. **패키지 받기(처음 한 번)** — `cd study-blog-api` → `npm install`(「added 124 packages」). 경고 두 줄과 「2 moderate severity vulnerabilities」는 DAY 52~56과 같은 uuid 8.3.2 때문이고, `npm audit fix --force`는 치지 않습니다. DAY 56 폴더에서 이어 만든다면 `npm install morgan express-rate-limit`(「added 8 packages」)로 더하고, 이 폴더의 파일과 같게 고칩니다(errors.js · middlewares/limiter.js를 더하고 middlewares/logger.js를 지움).
4. **.env** — DAY 56에서 만든 `.env`를 그대로 씁니다(새로 더할 값 없음). 새로 받은 폴더라면 `.env.example`을 `.env`로 복사하고(Windows cmd는 `copy .env.example .env`) DAY 56과 같은 값을 적습니다.
5. **켜기** — `npm start`(코드를 고치면서 쓸 때는 `npm run dev`). `데이터베이스에 연결했습니다` → `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것이고, 요청을 보낼 때마다 morgan의 한 줄(메서드 · 주소 · 상태 코드 · 걸린 시간 · 응답 크기)이 찍힙니다.
6. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다(Windows PowerShell 5.1에서는 `curl.exe`). 토큰은 로그인 응답의 `"token":"…"` 안의 글자(따옴표 빼고)를 `-H "Authorization: Bearer 토큰"`의 `토큰` 자리에 붙여 넣습니다. Postman으로 보내려면 아래 「Postman 컬렉션」.

## 돌리는 차례

study-blog-api 폴더에서 켠 뒤, 새 터미널에서 차례로 칩니다. 시작 상태 — 윤구름(cloud@example.com)이 DAY 55에서 가입해 있고, context-api 글은 DAY 56 끝에 지워져 없습니다(없으면 먼저 `curl -i -X POST http://localhost:8080/auth/signup -H "Content-Type: application/json" -d "@signup.json"`로 가입). `토큰`은 ①에서 받은 글자입니다.

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "@login.json"` | 200 OK — `{"data":{"token":"…"}}`, `RateLimit: "5-in-15min"; r=4; t=900` (26장) |
| ② `curl -i http://localhost:8080/posts/use-state` | 200 OK — 응답 헤더의 `ETag` 값을 ③에 씀 |
| ③ `curl -i http://localhost:8080/posts/use-state -H 'If-None-Match: (②의 ETag)'` | 304 Not Modified — 본문 없음 (10장) |
| ④ `curl -i -X POST http://localhost:8080/posts -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@new-post.json"` | 201 Created — context-api |
| ⑤ 같은 요청을 한 번 더 | 409 Conflict — `이미 있는 slug입니다` (21장) |
| ⑥ `curl -i -X POST http://localhost:8080/posts -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `slug · title · date · summary가 필요합니다` |
| ⑦ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "{slug: 'a'}"` | 400 Bad Request — `JSON 형식이 올바르지 않습니다` (19장) |
| ⑧ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@big-post.json"` | 413 Payload Too Large — `본문이 너무 큽니다` (19장) |
| ⑨ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json; charset=bogus" -d "{}"` | 415 Unsupported Media Type — `요청 본문을 읽을 수 없습니다` (19장) |
| ⑩ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@new-post.json"` | 401 Unauthorized — `로그인이 필요합니다`, `WWW-Authenticate: Bearer` (20장) |
| ⑪ `curl -i -X POST http://localhost:8080/posts -H "Authorization: Bearer abc" -H "Content-Type: application/json" -d "@new-post.json"` | 401 Unauthorized — `토큰이 올바르지 않습니다` (20장) |
| ⑫ `curl -i -X PATCH http://localhost:8080/posts/use-state -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@edit-post.json"` | 403 Forbidden — `내 글만 고칠 수 있습니다` |
| ⑬ `curl -i http://localhost:8080/posts/no-such` · `curl -i http://localhost:8080/post/use-state` · `curl -i -X PUT http://localhost:8080/posts/use-state -H "Content-Type: application/json" -d "@edit-post.json"` | 404 Not Found — `글을 찾을 수 없습니다` · `없는 주소입니다` · `없는 주소입니다` (11장) |
| ⑭ `curl -i -X POST http://localhost:8080/posts/context-api/cover -H "Authorization: Bearer 토큰" -F "cover=@big.png"` | (`HTTP/1.1 100 Continue` 뒤에) 413 — `파일이 너무 큽니다` (19장) |
| ⑮ 같은 주소에 `-F "image=@cover.png"` · `-F "cover=@new-post.json"` · 파일 없이 | 400 — `받을 수 없는 파일 필드입니다` · `png · jpg 그림만 올릴 수 있습니다` · `cover 필드에 그림 파일이 필요합니다` |
| ⑯ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@edit-post.json"` | 200 OK — 제목이 `Context API — 전역 상태` |
| ⑰ `curl -i -X DELETE http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰"` → `curl -i http://localhost:8080/posts/context-api` | 204 No Content → 404 `글을 찾을 수 없습니다` |
| ⑱ `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "@wrong-login.json"`을 다섯 번 | 401 다섯 번 — `RateLimit`의 r이 4 → 0 (27장) |
| ⑲ 같은 요청을 한 번 더, 이어서 `-d "@login.json"`(맞는 비밀번호) | 429 Too Many Requests 둘 — `로그인 시도가 너무 많습니다. 잠시 뒤 다시 시도하세요`, `Retry-After: (초)` (27 · 28장) |
| ⑳ 서버를 Ctrl + C로 끄고 다시 `npm start` → ①을 다시 | 200 OK — 센 횟수가 처음부터 (28장) |
| ㉑ `curl -i http://localhost:8080/uploads` | 301 Moved Permanently — `Location: /uploads/` (express.static, 10장) |

- 서버 터미널에는 요청마다 morgan의 한 줄이 찍히고, 400번대에는 스택이 찍히지 않습니다. 500(서버 쪽 오류)만 스택이 찍힙니다(18 · 44장) — 켜 둔 채 데이터베이스 서버를 멈추고 `curl -i http://localhost:8080/users/1`을 보내면 500 `서버에서 오류가 났습니다`와 터미널의 SequelizeConnectionRefusedError 스택이 보입니다.
- 로그인 제한은 같은 IP에서 시간 창(첫 요청부터 15분) 동안 센 실패가 5번을 넘으면 걸립니다. 성공한 로그인은 세지 않습니다. 수업 중 막히면 서버를 다시 켭니다(센 횟수는 서버 메모리에 있음).

## Postman 컬렉션

`study-blog-api/study-blog-api.postman_collection.json` — Postman Collection v2.1 형식의 요청 열다섯입니다(장표 37장 오른쪽 목록). 요청마다 Post-response 검사(pm.test — 상태 코드 · 메시지)가 있고, 컬렉션 자체에 모든 요청 뒤에 도는 응답 형식 검사(실패는 `{ error: { message } }`, 204가 아닌 성공은 `{ data }`)가 있습니다. 컬렉션 변수는 `base_url`(`http://localhost:8080`)과 `token`(「로그인 (200)」의 검사가 받은 토큰을 담음)입니다.

- **불러오기 · 실행** — Postman 문서 기준 : 워크스페이스에서 Import로 파일을 고르거나 끌어 놓고, 컬렉션을 고른 뒤 Run → Run type에서 Functional · Local → Start run. 요청을 차례로 보내고 요청마다 검사 결과가 남습니다(앱 판에 따라 메뉴 이름이 다를 수 있음).
- **계정** — 로그인하지 않아도(가벼운 API 클라이언트) 요청을 보내고 Post-response 스크립트를 쓸 수 있지만, 컬렉션 · 컬렉션 변수 · 불러오기는 워크스페이스(무료 계정으로 로그인)에서 씁니다(장표 38장).
- **시작 상태** — 윤구름이 가입해 있고 context-api 글이 없어야 합니다(위 「돌리는 차례」와 같음). 끝에서 context-api를 지우므로 다시 돌릴 수 있습니다.
- **주의** — 컬렉션에는 틀린 비밀번호 로그인(401)이 하나 있어, 15분 안에 여섯 번 돌리면 여섯째의 「로그인 (200)」이 429가 되고, 토큰이 없어 뒤 요청의 검사가 실패합니다. 서버를 다시 켜면 처음부터입니다.
- 오늘 완성 코드에서는 요청 열다섯의 검사 마흔둘이 모두 통과합니다. DAY 56 코드에 돌리면 「JSON 형식이 틀린 본문 (400)」의 메시지 검사 하나가 실패합니다(영어 메시지).
- 그림 올리기(multipart)와 로그인 여섯째(429)는 컬렉션에 넣지 않았습니다 — 파일은 Postman의 Body에서 form-data로 직접 고르고, 429는 위 「돌리는 차례」 ⑱ · ⑲로 봅니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `errors.js` | 3~8 | ① `httpError` — `new Error(message)`에 `error.status = status`를 붙여 돌려줌 (16장) |
| `errors.js` | 10~23 | ② `toHttpError` — `err.type`(express.json) · `err.code`(multer)로 나눠 상태 코드와 한국어 메시지 (19장) |
| `app.js` | 4 · 6 | `import morgan from 'morgan'` · `import { httpError, toHttpError } from './errors.js'` |
| `app.js` | 17~18 | ① `app.use(morgan('dev'))` (29장) |
| `app.js` | 38~41 | ⑥ `throw httpError(404, '없는 주소입니다')` (18장) |
| `app.js` | 43~52 | ⑦ `res.headersSent` → `toHttpError(err)` → 500 이상만 `console.error(err.stack)` → `res.set(error.headers)` → `res.status(status).json({ error: { message } })` (18장) |
| `middlewares/limiter.js` | 6~15 | `rateLimit({ windowMs, limit, skipSuccessfulRequests, standardHeaders, legacyHeaders, handler })` — handler는 `next(httpError(429, …))` (26장) |
| `middlewares/auth.js` | 6~26 · 28~33 | `throw unauthorized(…)` · `unauthorized`가 `error.headers = { 'WWW-Authenticate': 'Bearer' }`를 담음 (20장) |
| `routes/posts.js` | 27 · 35 · 48~57 · 63~64 · 75~76 · 84~87 · 99 | 실패 응답 열하나가 `throw httpError(…)`, ③의 catch는 Sequelize 오류 이름으로 409 · 400을 던지고 그 밖은 `throw error` (16 · 21 · 42장) |
| `routes/auth.js` | 7 · 42~43 | `import loginLimiter` · `router.post('/login', loginLimiter, async …)` (26장) |
| `routes/users.js` · `routes/auth.js` | users 22 · 32, auth 16 · 19 · 36 · 46 · 56 · 69 | 404 · 400 · 409 · 401도 `throw httpError(…)` |
| `middlewares/upload.js` | 21~24 | 확장자가 목록에 없으면 `cb(httpError(400, 'png · jpg 그림만 올릴 수 있습니다'))` |
| `package.json` | 14 · 16 | `"express-rate-limit": "^8.7.5"` · `"morgan": "^1.12.1"` (43장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| 없는 글인데 200 `{"data":null}` | `httpError(404, …)`만 쓰고 `throw`를 빠뜨림 — 오류를 만들기만 하고 아래 줄 `res.json`이 실행됨 (장표 46장) |
| 500 응답에 `connect ECONNREFUSED …` 같은 서버 정보 | ⑦에서 500 이상도 `error.message`를 그대로 보냄 — 500 이상은 「서버에서 오류가 났습니다」 (18 · 46장) |
| 맞는 비밀번호인데 429 | 같은 IP에서 로그인 실패가 5번을 넘음 — Retry-After의 초를 기다리거나 서버를 다시 켬 (27 · 28장) |
| Postman 컬렉션의 여섯째 실행에서 검사가 줄줄이 실패 | 컬렉션의 틀린 비밀번호 요청이 쌓여 로그인이 429 — 서버를 다시 켬 (38장) |
| 실패 응답에 영어 메시지 | ⑦에서 `toHttpError(err)`를 거치지 않음 (19장) |
| 401에 `WWW-Authenticate`가 없음 | ⑦의 `if (error.headers) res.set(error.headers);`가 빠짐 (20장) |
| 요청마다 로그가 두 줄 | middlewares/logger.js(`app.use(logger)`)와 morgan을 함께 둠 — logger.js를 지움 (29장) |
| 오류 처리 미들웨어가 불리지 않고 HTML 오류 화면 | ⑦의 매개변수가 넷이 아님(`(err, req, res, next)`) 또는 ⑦이 라우트보다 앞에 있음 (DAY 51 43장) |

## 오늘의 예제 — 수업용으로 지은 것

- 사람 넷(김하늘 · 이바다 · 박별 · 윤구름)과 글 셋은 DAY 43 · 44 · 55 그대로, 넷째 글 context-api는 DAY 55와 같은 값입니다.
- 패키지 오류의 한국어 메시지(「JSON 형식이 올바르지 않습니다」 · 「본문이 너무 큽니다」 · 「요청 본문을 읽을 수 없습니다」 · 「파일이 너무 큽니다」 · 「받을 수 없는 파일 필드입니다」 · 「파일 요청을 읽을 수 없습니다」)와 429 메시지(「로그인 시도가 너무 많습니다. 잠시 뒤 다시 시도하세요」), 로그인 제한(15분 · 5번), Postman 요청 이름은 수업용으로 정한 것입니다. 나머지 실패 메시지는 DAY 51~56과 같습니다.
- `Payload Too Large` · `Unsupported Media Type` · `Too Many Requests`는 Node.js가 찍는 상태 코드의 이름입니다.
- RateLimit 헤더의 `t`와 `Retry-After`는 시간 창이 끝날 때까지 남은 초라, 요청을 보낸 때에 따라 다릅니다. 토큰과 ETag도 요청마다 다릅니다.
