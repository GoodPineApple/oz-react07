# DAY 58 · API 문서화 및 AI 명세 · 테스트 초안 설계

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day58 https://github.com/GoodPineApple/oz-react07.git day58
```

오늘 쓰는 것은 `day58/study-blog-api` · `day58/study-blog-api-layered` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/openapi.json` | 새 파일 — API 명세(OpenAPI 3.1.2, 631줄) : openapi · info · servers · tags · paths(주소 11 · 동작 14) · components(인증 방식 bearerAuth · 스키마 10 · 공통 응답 4). 예시(example)는 오늘 서버에서 받은 응답에서 옮김 (장표 12~17 · 57장) |
| `study-blog-api/app.ts` | `import { readFile }` · `import swaggerUi`, 서버를 켤 때 `openapi.json`을 한 번 읽음(`JSON.parse` — 값의 타입은 any), ⑤에 `app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi))` (21 · 58장) |
| `study-blog-api/package.json` · `package-lock.json` | DAY 57의 패키지에 swagger-ui-express 5.0.1이, devDependencies에 그 타입 @types/swagger-ui-express 4.1.8이 더해짐(화면 파일은 swagger-ui-dist 5.36.0 — lock 파일에 적힘) (8 · 21 · 58장) |
| `study-blog-api/study-blog-api.postman_collection.json` | 수업 중 Postman 실습에서 불러올 수 있는 컬렉션 — DAY 57의 요청 열다섯에 일곱을 더한 스물둘과 pm.test 검사(장표에서는 다루지 않음, 아래 「Postman 컬렉션」) |
| `study-blog-api/errors.ts` · `db.ts` · `env.ts` · `models.ts` · `tsconfig.json` · `routes/` · `middlewares/` · `auth.sql` · `cover.sql` · `.env.example` · `.gitignore` · `big-post.json` · `cover.png` · `cover.jpg` · `big.png` · `fake.png` · `signup.json` · `login.json` · `wrong-login.json` · `new-post.json` · `edit-post.json` | DAY 57 판 그대로 |
| `study-blog-api-layered/` | 다섯째 섹션(46~54장)의 계층 판 — 위 study-blog-api에서 `routes/posts.ts`(127줄 → 24줄)를 `controllers/posts.ts`(76줄) · `services/posts.ts`(98줄)로 나누고 `AGENTS.md`(23줄)를 더함. 나머지 파일 · 패키지 · 주소 · 응답은 study-blog-api와 같음 (아래 「계층 판」) |

`node_modules` · `.env` · `uploads`는 들어 있지 않습니다.

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS. node가 .ts 파일의 타입 표시를 지우고 바로 실행합니다(DAY 52 9장). Node.js 18처럼 낮은 판에서는 `npm start`가 `Unknown file extension ".ts"`로 멈추므로 `node -v`를 봅니다.
2. **TiDB Cloud** — DAY 57까지 쓴 study_blog 그대로(DAY 43 `study_blog.sql` → DAY 44 `blog_users.sql` → DAY 55 `auth.sql` → DAY 56 `cover.sql`). 오늘 새로 실행할 SQL은 없습니다.
3. **패키지 받기(처음 한 번)** — `cd study-blog-api` → `npm install`(「added 143 packages」 — DAY 57의 139에 swagger-ui-express · swagger-ui-dist · @scarf/scarf · @types/swagger-ui-express). 경고 두 줄과 「2 moderate severity vulnerabilities」는 DAY 52~57과 같은 uuid 8.3.2 때문이고, `npm audit fix --force`는 치지 않습니다. 끝에 찍히는 `npm warn install-scripts … @scarf/scarf@1.4.0 (postinstall: node ./report.js)`는 이 스크립트를 package.json의 allowScripts(설치 스크립트를 허락한 패키지 목록)에 아직 적지 않았다는 안내입니다 — npm 11.20.0은 막지 않고 실행한 뒤 알림만 남깁니다. @scarf/scarf는 패키지를 만든 사람에게 설치 통계를 보내는 패키지이고, 돌리지 않으려면 `npm install-scripts deny @scarf/scarf`를 칩니다(장표 8장). DAY 57 폴더에서 이어 만든다면 `npm install swagger-ui-express`(「added 3 packages」)와 `npm install -D @types/swagger-ui-express`(「added 1 package」 — 타입 검사용)로 더하고, `openapi.json` · `app.ts`(와 Postman 컬렉션)를 이 폴더와 같게 고칩니다.
4. **.env** — DAY 57에서 쓴 `.env`를 그대로 씁니다(새로 더할 값 없음). 새로 받은 폴더라면 `.env.example`을 `.env`로 복사하고(Windows cmd는 `copy .env.example .env`) DAY 57과 같은 값을 적습니다.
5. **켜기** — `npm start`(코드를 고치면서 쓸 때는 `npm run dev`). `데이터베이스에 연결했습니다` → `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것입니다. `openapi.json`을 고쳤으면 서버를 다시 켭니다 — 서버를 켤 때 한 번 읽고, `npm run dev`(node --watch)도 import한 파일만 지켜보므로 `openapi.json`을 고쳐서는 다시 켜지지 않습니다(22장).
6. **타입 검사** — `npm run typecheck`(tsc). 오류가 없으면 아무것도 찍지 않습니다(DAY 53 12장 — 오늘 코드는 오류 0). node는 타입을 검사하지 않으므로 타입이 틀려도 `npm start`는 켜집니다 — 코드를 고친 뒤에는 따로 칩니다. 명세(openapi.json)는 타입 검사 밖이라 틀리게 고쳐도 통과합니다 — 명세는 /docs 화면과 요청으로 확인합니다(16장).
7. **API 문서 열기** — 브라우저로 `http://localhost:8080/docs`. 아래 「/docs 쓰는 차례」.
8. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다(Windows PowerShell 5.1에서는 `curl.exe`). 토큰은 로그인 응답의 `"token":"…"` 안의 글자(따옴표 빼고)를 `-H "Authorization: Bearer 토큰"`의 `토큰` 자리에 붙여 넣습니다.

## /docs 쓰는 차례 (Swagger UI)

| 차례 | 보이는 것 (장표) |
|---|---|
| ① 브라우저로 `http://localhost:8080/docs` | `/docs/`로 옮겨 가며(301) 「공부 노트 API 1.0.0 OAS 3.1」, 설명, Servers, Authorize 단추, auth · posts · users · files 묶음의 동작 열넷, 자물쇠 다섯 (3 · 22장) |
| ② GET /posts/{slug}를 펼쳐 Try it out → slug 칸(예시 use-state로 채워짐) 그대로 Execute | Curl · Request URL · Server response(200과 본문 · 응답 헤더), 그 아래에 명세의 Responses(200 · 404) (23장) |
| ③ slug 칸을 no-such로 바꿔 Execute | 404 — `글을 찾을 수 없습니다` |
| ④ POST /auth/login을 펼쳐 Try it out → Execute(본문 칸은 명세의 예시 — login.json과 같은 값) | 200 — `{"data":{"token":"…"}}` |
| ⑤ 맨 위 Authorize → Value 칸에 ④의 토큰(따옴표 없이) → Authorize → Close | 「Authorized」, 자물쇠가 잠긴 모양으로 바뀜 (24장) |
| ⑥ GET /auth/me를 펼쳐 Try it out → Execute | Curl에 `-H 'Authorization: Bearer …'`가 붙고 200 — 윤구름의 id · email · name (24장) |

- 화면에서 보낸 요청도 실제 데이터베이스를 읽고 바꿉니다. POST · PATCH · DELETE는 curl처럼 조심해서 보냅니다.
- 토큰은 1시간 뒤 만료됩니다(DAY 55). 화면을 새로 고치면 넣은 토큰이 지워져(Swagger UI의 persistAuthorization 기본값 false) 다시 넣습니다.
- 서버 터미널에는 화면 파일 요청(`GET /docs/swagger-ui-bundle.js` 등)과 화면이 보낸 API 요청이 morgan 한 줄씩 찍힙니다(59장).
- `/docs`는 로그인 없이 누구나 여는 주소입니다. 명세의 예시에 실제 토큰 · 비밀번호 · 비밀 키를 넣지 않습니다(40장).

## 돌리는 차례 (curl)

study-blog-api 폴더에서 켠 뒤, 새 터미널에서 차례로 칩니다. 시작 상태는 DAY 57 수업이 끝난 때와 같습니다 — 윤구름(cloud@example.com)이 가입해 있고 context-api 글은 없습니다. `토큰`은 ⑤에서 받은 글자입니다. 장표의 기록은 윤구름이 없는 상태(DAY 56 `cover.sql`까지)에서 시작해 ①이 201입니다.

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i -X POST http://localhost:8080/auth/signup -H "Content-Type: application/json" -d "@signup.json"` | 윤구름이 없으면 201 Created — `{"data":{"id":4,"email":"cloud@example.com","name":"윤구름"}}`, 이미 있으면 ②와 같은 409 |
| ② 같은 요청을 한 번 더 | 409 Conflict — `이미 있는 email입니다` (60장) |
| ③ `curl -i -X POST http://localhost:8080/auth/signup -H "Content-Type: application/json" -d '{"email":"new@example.com","password":"short","name":"새사람"}'` | 400 Bad Request — `비밀번호는 8자 이상이어야 합니다` (60장) |
| ④ `curl -i -X POST http://localhost:8080/auth/signup -H "Content-Type: application/json" -d "@big-post.json"` · 같은 본문으로 `/auth/login` | 413 Payload Too Large 둘 — `본문이 너무 큽니다` |
| ⑤ `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "@login.json"` | 200 OK — `{"data":{"token":"…"}}` |
| ⑥ `curl -i http://localhost:8080/auth/me -H "Authorization: Bearer 토큰"` → 헤더 없이 `curl -i http://localhost:8080/auth/me` | 200 — 윤구름의 id · email · name → 401 — `로그인이 필요합니다`, `WWW-Authenticate: Bearer` (60장) |
| ⑦ `curl -i http://localhost:8080/posts` · `curl -i "http://localhost:8080/posts?q=use"` | 200 — 글 셋 · 200 — use-state · use-effect |
| ⑧ `curl -i http://localhost:8080/posts/use-state` · `curl -i http://localhost:8080/posts/no-such` | 200 · 404 — `글을 찾을 수 없습니다` (13장) |
| ⑨ `curl -i -X POST http://localhost:8080/posts -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@new-post.json"`을 두 번 | 201 Created(context-api) → 409 — `이미 있는 slug입니다` (43 · 44장) |
| ⑩ 같은 주소에 `-d "{}"`(토큰 있음) · 토큰 없이 `-d "@new-post.json"` · `-d "@big-post.json"`(토큰 있음) | 400 `slug · title · date · summary가 필요합니다` · 401 `로그인이 필요합니다` · 413 `본문이 너무 큽니다` (14 · 43 · 44장) |
| ⑪ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@edit-post.json"` | 200 — 제목이 `Context API — 전역 상태` |
| ⑫ ⑪을 `/posts/use-state`로 · `/posts/no-such`로 · 토큰 없이 · `-d "{slug: 'a'}"`로 · `-d "@big-post.json"`로 | 403 `내 글만 고칠 수 있습니다` · 404 `글을 찾을 수 없습니다` · 401 · 400 `JSON 형식이 올바르지 않습니다` · 413 (43장) |
| ⑬ `curl -i -X POST http://localhost:8080/posts/context-api/cover -H "Authorization: Bearer 토큰" -F "cover=@cover.png"` → 응답의 cover_url로 `curl -s -o /dev/null -w "%{http_code} %{content_type} %{size_download}\n" http://localhost:8080/uploads/(파일 이름).png` | 200 — `"cover_url":"/uploads/(파일 이름).png"` → `200 image/png 27669` |
| ⑭ `curl -i http://localhost:8080/uploads/no-such.png` | 404 — `없는 주소입니다` |
| ⑮ ⑬의 그림 올리기를 `-F "cover=@new-post.json"`로 · `-F "cover=@big.png"`로 · 토큰 없이 · `/posts/use-state/cover`로 · `/posts/no-such/cover`로 | 400 `png · jpg 그림만 올릴 수 있습니다` · (`HTTP/1.1 100 Continue` 뒤에) 413 `파일이 너무 큽니다` · 401 · 403 `내 글에만 그림을 올릴 수 있습니다` · 404 |
| ⑯ `curl -i -X DELETE http://localhost:8080/posts/use-state -H "Authorization: Bearer 토큰"` | 403 — `내 글만 지울 수 있습니다` (44장) |
| ⑰ `curl -i -X DELETE http://localhost:8080/posts/context-api` → 토큰을 붙여 → 한 번 더 | 401 → 204 No Content → 404 (43 · 44장) |
| ⑱ `curl -i http://localhost:8080/users` · `/users/1` · `/users/99` · `/users/1/posts` · `/users/99/posts` | 200(넷) · 200 김하늘 · 404 `사용자를 찾을 수 없습니다` · 200(김하늘의 글 둘) · 404 (60장) |
| ⑲ `curl -i http://localhost:8080/` · `curl -i http://localhost:8080/docs` · `curl -i http://localhost:8080/docs/` | 200 `{"data":"공부 노트 API"}` · 301 `Location: /docs/` · 200 text/html (21장) |
| ⑳ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json; charset=bogus" -d "{}"` · `curl -i http://localhost:8080/post/use-state` | 415 `요청 본문을 읽을 수 없습니다` · 404 `없는 주소입니다` — 명세의 info.description에 공통으로 적은 응답 (60장) |
| ㉑ (60장 표를 다시 만들 때만) `curl -i -X POST http://localhost:8080/auth/signup -H "Content-Type: application/json" -d '{"email":"tmp@example.com","password":"temp-pass-2026","name":"임시"}'` → 같은 본문으로 `/auth/login` → 데이터베이스에서 `DELETE FROM users WHERE email = 'tmp@example.com';` → 그 토큰으로 `GET /auth/me` · `POST /posts`(`-d "@new-post.json"`) | 201 → 200(토큰) → 404 `사용자를 찾을 수 없습니다` · 400 `없는 사용자입니다` — 토큰은 맞는데 그 사람이 테이블에 없는 경우 |
| ㉒ `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "{}"` → `-d "@wrong-login.json"`을 네 번 → 한 번 더 | 400 `email과 password가 필요합니다` → 401 넷 `이메일 또는 비밀번호가 맞지 않습니다` → 429 `로그인 시도가 너무 많습니다. 잠시 뒤 다시 시도하세요`, `Retry-After: (초)` |
| ㉓ (내 컴퓨터의 MySQL일 때) 서버를 켜 둔 채 MySQL 서버를 멈추고 `curl -i http://localhost:8080/users/1` → MySQL을 다시 켜고 같은 요청 | 500 `서버에서 오류가 났습니다`(서버 터미널에 SequelizeConnectionRefusedError 스택) → 200 (60장) |

- ⑲의 `/docs` 둘을 뺀 요청 55개가 60장 표의 「실제」 칸입니다. 동작마다 명세에 적은 상태 코드는 모두 실제로 받았고, 명세에 없는 것은 공통으로 적은 415 · 500 · 없는 주소 404뿐입니다.
- ㉒ — 로그인 시도 제한(DAY 57)은 15분 동안 실패 5번까지입니다. 400도 실패로 세고(express-rate-limit은 상태 코드 400 미만을 성공으로 보고 세지 않음), ④의 로그인 413은 본문을 읽는 express.json(app.ts ③)에서 멈춰 로그인 라우트에 닿지 않으므로 세지 않습니다. 막히면 서버를 다시 켭니다(센 횟수는 서버 메모리에 있음).
- ③ · ㉑의 본문은 작은따옴표로 감싼 JSON입니다. 같은 내용을 파일로 저장해 `-d "@파일이름.json"`으로 보내도 됩니다(signup.json과 같은 방법).
- 계층 판(`study-blog-api-layered`)을 켜고 같은 차례로 보내도 상태 코드 · 본문이 같습니다(아래 「계층 판」).

## Postman 컬렉션

`study-blog-api/study-blog-api.postman_collection.json` — Postman Collection v2.1 형식의 요청 스물둘입니다. DAY 57의 열다섯에 명세와 대조해 찾은 실패 · 정상 케이스 일곱을 짝이 되는 자리에 더했습니다(5 · 6 가입 실패 둘은 로그인 앞, 9 · 10 내 정보 둘은 로그인 뒤, 18 남의 글 지우기, 21 · 22 사용자). 요청마다 Post-response 검사(pm.test — 상태 코드 · 메시지)가 있고, 컬렉션 자체에 모든 요청 뒤에 도는 응답 형식 검사가 있습니다. 컬렉션 변수는 `base_url`(`http://localhost:8080`)과 `token`(「로그인 (200)」의 검사가 받은 토큰을 담음)입니다.

- **불러오기 · 실행** — DAY 57 README의 「Postman 컬렉션」과 같습니다 : 워크스페이스에서 Import로 파일을 고르고, 컬렉션을 고른 뒤 Run → Start run(앱 판에 따라 메뉴 이름이 다를 수 있음).
- **명세를 컬렉션으로** — Postman은 OpenAPI 명세를 컬렉션으로 불러올 수도 있습니다(Postman 문서 「You can import an OpenAPI specification as a collection」 — 장표 27장). 오늘 받은 컬렉션은 명세에서 불러온 것이 아니라 DAY 57 컬렉션에 요청을 더한 것입니다.
- **계정** — 컬렉션 · 불러오기 · Collection Runner는 무료 계정으로 로그인한 워크스페이스에서 씁니다. Swagger UI(/docs)는 계정 없이 엽니다.
- **시작 상태** — 윤구름이 가입해 있고 context-api 글이 없어야 합니다(「같은 email로 가입 (409)」가 윤구름을 씀). 끝에서 context-api를 지우므로 다시 돌릴 수 있습니다.
- 오늘 완성 코드에서는 요청 스물둘의 검사 예순셋이 모두 통과합니다(두 번 이어 돌려도 같음).
- **주의** — 틀린 비밀번호 로그인(401)이 하나 있어, 15분 안에 여섯 번 돌리면 여섯째의 「로그인 (200)」이 429가 되고 뒤 요청의 검사가 실패합니다. 위 「돌리는 차례」 ㉒를 한 뒤에도 같습니다. 서버를 다시 켜면 처음부터입니다.
- 그림 올리기(multipart)와 429는 DAY 57처럼 컬렉션에 넣지 않았습니다.

## dotenv로 바꿔 보려면 (받은 코드에는 없는 판 — 장표 32장)

오늘 코드는 `node --env-file=.env`(Node.js 기능)로 `.env`를 읽습니다. 같은 일을 dotenv 패키지로 하려면 세 곳을 바꿉니다.

1. `npm install dotenv` — 「added 1 package」(dotenv 18.0.10).
2. `app.ts` — 머리 주석 다음 줄, 다른 import보다 먼저 `import 'dotenv/config';`를 씁니다. db.ts가 env.ts의 `env()`로 값을 읽기 전에 `.env`를 읽어야 하기 때문입니다(dotenv README FAQ 「Import dotenv/config before modules that read environment variables.」). dotenv는 패키지 안에 타입이 있어 @types를 따로 받지 않습니다(바꾼 판도 `npm run typecheck` 통과).
3. `package.json` — `"start": "node app.ts"`, `"dev": "node --watch app.ts"`(`--env-file=.env`를 뺌).

바꾼 판도 `npm start` → `데이터베이스에 연결했습니다`로 같습니다. 다른 점(장표 31 · 32장) — `.env`가 없으면 `node --env-file`은 `node: .env: not found`로 멈추지만, dotenv는 그 자리에서 멈추지 않고 값이 `undefined`인 채 다음 줄로 갑니다. 오늘 코드에서는 그 값을 읽는 env.ts의 `env()`가 멈춥니다 — dotenv 판을 .env 없이 켜면 db.ts 6번 줄의 `env('DB_NAME')`이 `Error: .env에서 DB_NAME 값을 찾지 못함`으로 서버를 멈춥니다. `import 'dotenv/config'`를 db.ts를 가져오는 줄보다 아래에 두면 .env가 있어도 같은 Error로 멈춥니다(import는 적힌 차례대로 실행되어 db.ts가 먼저 돎). `require('dotenv').config()`로 부르면 `◇ injected env (7) from .env`처럼 읽은 개수를 찍고, `import 'dotenv/config'`는 아무것도 찍지 않습니다. 이미 있는 환경 변수는 둘 다 덮지 않습니다(`DB_NAME=from_shell node --env-file=.env -p "process.env.DB_NAME"` → `from_shell`).

## 계층 판 (study-blog-api-layered — 장표 46~54장)

study-blog-api의 글 기능만 controller · service 계층으로 나눈 판입니다. 주소 · 상태 코드 · 응답 본문은 study-blog-api와 같습니다.

| 파일 | 하는 일 |
|---|---|
| `routes/posts.ts` (24줄) | 주소마다 미들웨어(requireAuth · upload)와 controller 함수를 잇기만 함 |
| `controllers/posts.ts` (76줄) | req에서 값을 꺼내 검사(400), service를 부르고 상태 코드와 `{ data }`로 응답. 모델은 부르지 않음 |
| `services/posts.ts` (98줄) | 규칙(내 글만 · 새 글의 번호 · 겹치는 slug)과 모델 호출. req · res를 쓰지 않고, 실패는 `throw httpError(…)` — 응답은 app.ts의 ⑦ |
| `AGENTS.md` (23줄) | AI 코딩 도구가 읽는 규칙 파일 — 스택과 명령 · 계층 · 지킬 것 · 끝났다고 하기 전에 (51장) |

- **켜기** — `cd study-blog-api-layered` → `npm install`(package.json은 study-blog-api와 같음) → study-blog-api의 `.env`를 이 폴더에 복사 → `npm start`. 데이터베이스(study_blog)도 같이 씁니다. 두 폴더 모두 8080을 쓰므로 하나씩 켭니다.
- **확인한 것 (53장)** — `npm run typecheck` 오류 0. `grep -n "req\.\|res\." services/posts.ts` · `grep -n "Post\.\|User\." controllers/posts.ts routes/posts.ts` · `grep -rn "process\.env" controllers services routes`는 모두 찾은 줄 없음(exit 1). 위 「돌리는 차례」 ①~㉓의 요청 57개를 study-blog-api와 계층 판에 같은 차례로 보내 상태 코드 · 헤더 · 본문을 비교하니 모두 같았습니다(토큰 · Date · ETag · 올린 그림 이름 · RateLimit의 reset · Retry-After처럼 보낼 때마다 달라지는 값은 빼고 비교).
- **git 기록 (53장)** — study-blog-api를 커밋한 저장소에 계층 판을 덮어쓴 뒤의 `git status --short`는 ` M routes/posts.ts` · `?? AGENTS.md` · `?? controllers/` · `?? services/`, `git diff --stat`은 `1 file changed, 10 insertions(+), 113 deletions(-)`입니다.
- users · auth는 아직 routes/에 있습니다(글 기능만 나눔 — AGENTS.md에도 적음).

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `openapi.json` | 2 · 3~7 · 8~10 · 11~16 | `openapi`(3.1.2) · `info`(제목 · 판 · 설명 — 공통 404 · 415 · 500) · `servers`(http://localhost:8080) · `tags` (12장) |
| `openapi.json` | 17~483 | `paths` — 주소 11 · 동작 14 (12 · 41장) |
| `openapi.json` | 211~230 | GET /posts/{slug} — `parameters`(`"in": "path"`, `"required": true`) · `responses`(200의 schema · example, 404는 `$ref`) (13장) |
| `openapi.json` | 164~177 · 517~526 | POST /posts의 `security` · `requestBody`(`"required": true`) · `NewPost`의 `required` 넷 (14장) |
| `openapi.json` | 276~294 | DELETE /posts/{slug} — 204 · 401 · 403 · 404 (17장 — 같은 부분을 YAML로) |
| `openapi.json` | 484~630 | `components` — `securitySchemes/bearerAuth`(http · bearer · JWT) 486~491, `schemas`(Post 494~511 · Error 577~588 등 열), 공통 `responses`(Unauthorized · PostNotFound · UserNotFound · BodyTooLarge) 589~629 (15 · 57장) |
| `models.ts` | 22~34 · 45~53 | `interface PostModel`(user_id: number \| null · cover_url: string \| null) · `sequelize.define` — 명세의 `schemas/Post`와 칸마다 비교, NULL을 허락하는 user_id · cover_url은 명세에도 null (16장) |
| `app.ts` | 4 · 7 | `import { readFile } from 'node:fs/promises'` · `import swaggerUi from 'swagger-ui-express'` (21장) |
| `app.ts` | 18~19 | `const openapi = JSON.parse(await readFile('openapi.json', 'utf8'));` — 서버를 켤 때 한 번, npm start를 친 폴더 기준, 값의 타입은 any (16 · 21장) |
| `app.ts` | 40 · 45 | ⑤의 /docs 주석과 `app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));` — ⑥(없는 주소)보다 앞 (21장) |
| `package.json` | 21 · 30 | `"swagger-ui-express": "^5.0.1"` · devDependencies의 `"@types/swagger-ui-express": "^4.1.8"` (21 · 58장) |
| `routes/posts.ts` | 42~69 · 72~75 | 계층으로 나누기 전의 글 쓰기 — 한 함수가 요청 읽기 · 검사, 규칙, 데이터베이스, 응답을 모두 맡음 · 글 고치기도 글 찾기 · 404 · 403으로 시작 (47장) |
| `study-blog-api-layered/routes/posts.ts` | 11 | `router.post('/', requireAuth, posts.create);` — 주소와 controller 함수만 이음 (49장) |
| `study-blog-api-layered/controllers/posts.ts` | 41~50 | `create` — req.body 검사(400) → `postService.createPost(input, req.user!.id)` → 201 (49장) |
| `study-blog-api-layered/services/posts.ts` | 41~63 | `createPost` — `Post.max` · `Post.create`, 겹치는 slug(UNIQUE) → 409 · 없는 글쓴이(외래키) → 400을 httpError로 (49장) |
| `study-blog-api-layered/AGENTS.md` | 전체 | 스택과 명령 · 계층 · 지킬 것 · 끝났다고 하기 전에 (51장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `npm start`가 `ENOENT: no such file or directory, open 'openapi.json'`으로 멈춤 | openapi.json이 없거나 이름이 다름, 또는 다른 폴더에서 npm start — study-blog-api 폴더에서 켬 (장표 61장) |
| `npm run typecheck`가 `error TS7016: Could not find a declaration file for module 'swagger-ui-express'.` | swagger-ui-express의 타입을 받지 않음 — `npm install -D @types/swagger-ui-express`. 타입만 없는 것이라 npm start는 켜지고 /docs/도 200 (21장) |
| `npm start`가 `SyntaxError`로 멈춤 | openapi.json의 JSON 문법 — 쉼표 · 따옴표 · 괄호, JSON에는 주석을 쓸 수 없음 (17 · 61장) |
| 화면의 응답에 `Undocumented` | 받은 상태 코드가 명세의 responses에 없음 — 명세가 빠뜨렸으면 더하고, 명세가 맞으면 코드를 고침. 공통으로만 적은 415 · 500도 붙음 (42 · 60장) |
| openapi.json을 고쳤는데 화면이 그대로 | 서버를 켤 때 한 번 읽음 — 서버를 다시 켬. npm run dev도 openapi.json은 지켜보지 않음 (22장) |
| 자물쇠 동작이 401 `로그인이 필요합니다` | Authorize에 토큰을 넣지 않음 · 새로 고침으로 지워짐 · 1시간이 지나 만료 — 다시 로그인해 넣음 (24장) |
| `/docs/`가 404 `없는 주소입니다` | `app.use('/docs', …)`를 ⑥(없는 주소)보다 아래에 둠 — ⑥이 먼저 404를 던짐, ⑥보다 위로 (21장) |
| `Error: .env에서 DB_NAME 값을 찾지 못함`(dotenv 판) | .env가 없음, 또는 `import 'dotenv/config'`가 db.ts를 가져오는 줄보다 아래 — .env를 만들고, dotenv/config를 다른 import보다 위로 (32장) |
| `node: .env: not found` | .env가 없음 — .env.example을 .env로 복사해 값을 채움 (30 · 32장) |
| Postman 컬렉션의 여섯째 실행에서 검사가 줄줄이 실패 | 틀린 비밀번호 요청이 쌓여 로그인이 429 — 서버를 다시 켬 (DAY 57 29 · 30장) |

## 오늘의 예제 — 수업용으로 지은 것

- 사람 넷(김하늘 · 이바다 · 박별 · 윤구름)과 글 셋은 DAY 43 · 44 · 55 그대로, 넷째 글 context-api는 DAY 55와 같은 값입니다. ㉑의 임시 사용자(tmp@example.com)는 60장 표의 404 · 400을 받으려고 만든 사람입니다.
- 명세의 제목(「공부 노트 API」) · tags · summary · description의 글과 Postman 요청 이름은 수업용으로 정한 것입니다. 명세의 예시는 오늘 서버에서 받은 응답에서 옮겼고(그림 올리기의 cover_url은 그때 만들어진 파일 이름, 토큰은 앞부분만), 실패 메시지는 DAY 51~57과 같습니다.
- 토큰 · 올린 그림의 파일 이름 · ETag · Retry-After의 초는 요청마다 다릅니다.
