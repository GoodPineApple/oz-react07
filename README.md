# DAY 59 · In-memory DB 개념 및 Redis 기초

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day59 https://github.com/GoodPineApple/oz-react07.git day59
```

오늘 쓰는 것은 `day59/redis-basics` · `day59/study-blog-api` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `redis-basics/redis.ts` | Redis 클라이언트 — `createClient({ url: env('REDIS_URL') })`(REDIS_URL 줄이 없으면 `env()`가 Error로 멈춤), `error` 이벤트를 듣는 함수(「Redis 오류 :」 한 줄). 다른 파일이 `import { redis } from './redis.ts'`로 씀 (장표 23 · 24장) |
| `redis-basics/set-get.ts` | `npm run set-get` — SET · GET, 없는 키(null — GET의 값은 `string \| null`), 덮어쓰기, 숫자를 넣어도 글자 (25장) |
| `redis-basics/json.ts` | `npm run json` — 넣을 객체의 모양을 `interface SamplePost`로 적고 `JSON.stringify`로 SET, GET한 글자가 null이 아니면 `JSON.parse`해 `SamplePost`로 받음 (26 · 27장) |
| `redis-basics/del.ts` | `npm run del` — DEL · EXISTS, 여러 키는 배열로 (28장) |
| `redis-basics/expire.ts` | `npm run expire` — 기다리는 함수 `wait(ms: number): Promise<void>`, EXPIRE · TTL(-1 · -2), SET할 때 만료(`expiration`), 다시 SET하면 만료가 사라짐 — 11초쯤 걸림 (29 · 30장) |
| `redis-basics/peek.ts` | `npm run peek` — study-blog-api가 넣은 캐시 키 `study-blog:post:use-state`의 TTL과 값 (39장) |
| `redis-basics/package.json` · `package-lock.json` · `.env.example` · `.gitignore` | redis 6.4.0, scripts는 `node --env-file=.env 파일.ts`와 `typecheck`(tsc), devDependencies는 typescript 7.0.2 · @types/node, `.env.example`은 REDIS_URL 자리 (8장) |
| `redis-basics/env.ts` · `tsconfig.json` | study-blog-api와 같은 파일 — `env(이름)`은 .env의 값을 돌려주고 없으면 Error(DAY 52 17장), tsconfig.json은 tsc의 검사 설정(DAY 53 12장) (8장) |
| `study-blog-api/redis.ts` | 새 파일 — `redis-basics/redis.ts`와 같은 파일 (45장) |
| `study-blog-api/app.ts` | `import { redis } from './redis.ts'`, ⑨ `await redis.connect()` → 「Redis에 연결했습니다」 → listen (37 · 45장) |
| `study-blog-api/routes/posts.ts` | `CACHE_SECONDS = 60`, ② 글 하나 — Redis에 있으면 HIT, 없으면 MySQL에서 읽어 `SET … EX 60` 뒤 MISS, 응답 헤더 `X-Cache` (36 · 46장) |
| `study-blog-api/package.json` · `package-lock.json` | DAY 58의 패키지에 redis 6.4.0이 더해짐(@redis/client 등 모두 6개) (8 · 45장) |
| `study-blog-api/.env.example` | 맨 끝에 REDIS_URL 줄을 더함 (45장) |
| `study-blog-api/openapi.json` | GET /posts/{slug}의 200 응답에 `X-Cache` 헤더와 캐시 설명, info.description의 판 「(DAY 50~59)」 (46장) |
| `study-blog-api/` 나머지 | DAY 58 판 그대로(errors.ts · db.ts · env.ts · models.ts · tsconfig.json · routes/users.ts · routes/auth.ts · middlewares/ · auth.sql · cover.sql · 본문 JSON · 그림 · Postman 컬렉션) |

`node_modules` · `.env` · `uploads`는 들어 있지 않습니다.

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS. node가 .ts 파일의 타입 표시를 지우고 바로 실행합니다(DAY 52 9장).
2. **Redis Cloud 무료 데이터베이스(처음 한 번)** — cloud.redis.io에 가입(이메일 또는 Google · GitHub) → Databases → New database → 「Not ready? Try 30 MB for free」의 **Try 30 MB for free** → Name(예 `study-blog-cache`) · Database version(기본값) · Cloud vendor(Amazon Web Services) · Region(예 `Asia Pacific (Seoul) ap-northeast-2`) → **Create database**(Price $0/month). 이름 옆 표시가 초록 체크가 되고 Connect 단추가 켜지면 준비가 끝난 것입니다(장표 17장). 계정마다 무료 데이터베이스는 하나입니다.
3. **REDIS_URL 구하기** — 데이터베이스 화면의 **Connect** → Redis CLI 칸의 명령 `redis-cli -u redis://default:*******@호스트:포트`에서 **`-u` 뒤의 주소**만 씁니다. `*******`는 가린 비밀번호라, 오른쪽의 **눈 모양 단추**로 본 비밀번호로 바꿔 적습니다(19장). 비밀번호에 `@` `:` `/` 같은 글자가 있으면 % 꼴로 바꿉니다(@는 %40).
4. **redis-basics** — `cd redis-basics` → `npm install`(「added 10 packages」 · 「found 0 vulnerabilities」 — redis 등 6개와 타입 검사에 쓰는 typescript · @types/node 등 4개) → `.env.example`을 `.env`로 복사하고(Windows cmd는 `copy .env.example .env`) `REDIS_URL=` 뒤에 3의 주소를 적습니다.
5. **study-blog-api** — `cd study-blog-api` → `npm install`(「added 149 packages」 — DAY 58의 143개에 redis 등 6개). `.env`는 DAY 58의 `.env`(TiDB 값 · JWT_SECRET)를 그대로 쓰고 **맨 끝에 4와 같은 `REDIS_URL=…` 한 줄**을 더합니다 — 빠뜨리면 서버를 켤 때 데이터베이스에 연결하기 전에 「Error: .env에서 REDIS_URL 값을 찾지 못함」으로 멈춥니다. DAY 58 폴더에서 이어 만든다면 `npm install redis`(「added 6 packages」)로 더하고 `redis.ts` · `app.ts` · `routes/posts.ts` · `openapi.json`을 이 폴더와 같게 고칩니다.
6. **테이블** — TiDB Cloud의 study_blog는 DAY 58 그대로입니다. 오늘 새로 실행할 SQL은 없습니다.
7. **타입 검사** — 두 폴더에서 `npm run typecheck`(tsc). 오류가 없으면 아무것도 찍지 않습니다(DAY 53 12장 — 오늘 코드는 두 폴더 모두 오류 0). node는 타입을 검사하지 않고 실행하므로 코드를 고친 뒤에는 따로 칩니다(27장).

`.env`에는 Redis 비밀번호가 들어 있으므로 git에 올리지 않습니다(`.gitignore`에 `.env`).

## redis-basics 돌리는 차례

redis-basics 폴더에서 차례로 칩니다. 파일마다 끝에서 자기 키를 지우고 연결을 닫습니다.

| 명령 | 받는 것 (장표) |
|---|---|
| `npm run set-get` | `SET study-blog:greeting → OK`, `GET … → 안녕하세요`, 없는 키 `→ null`, 덮어쓴 뒤 `→ 반갑습니다`, `GET study-blog:visits → 3 string` (25장) |
| `npm run json` | `GET study-blog:sample-post → {"slug":"use-state",…} string`, `JSON.parse → useState — 바뀌는 값을 기억하는 훅 object` (26장) |
| `npm run del` | `EXISTS → 1`, `DEL → 1`, 한 번 더 `DEL → 0`, `GET → null`, `EXISTS → 0`, 배열로 둘을 지우면 `→ 1`(없는 키는 세지 않음) (28장) |
| `npm run expire` | `TTL → -1` → `EXPIRE … 10 → 1` → `TTL → 10` → 3초 뒤 남은 초가 줄어듦 → 11초 뒤 `GET → null` · `TTL → -2` → `SET … EX 60` 뒤 `TTL → 60` → 다시 SET 뒤 `TTL → -1` (29 · 30장, 남은 초는 돌린 때에 따라 1초쯤 다를 수 있음) |
| `npm run peek` | study-blog-api를 켜고 글 하나를 읽은 뒤 — `TTL study-blog:post:use-state → (60에서 줄어든 초)`, `GET … → {"id":1,"slug":"use-state",…}` (39장) |

## study-blog-api 돌리는 차례

study-blog-api 폴더에서 `npm start`(코드를 고치면서 쓸 때는 `npm run dev`)로 켭니다. 「데이터베이스에 연결했습니다」 → 「Redis에 연결했습니다」 → 「http://localhost:8080 에서 요청을 기다립니다」가 찍히면 켜진 것입니다(37장). 새 터미널에서 차례로 칩니다(Windows PowerShell 5.1은 `curl.exe`). 응답 헤더 `X-Cache`가 MISS(MySQL에서 읽고 Redis에 둠)인지 HIT(Redis에서 읽음)인지 봅니다. `토큰`은 `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "@login.json"`으로 받은 글자입니다(DAY 55 — 윤구름이 없으면 먼저 `/auth/signup`에 `@signup.json`).

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i http://localhost:8080/posts/use-state` | 200 · `X-Cache: MISS` — 서버 터미널에 `Executing (default): SELECT …` 줄 뒤 요청 로그 (38장) |
| ② ①을 한 번 더 | 200 · `X-Cache: HIT` — SQL 줄 없이 요청 로그, 본문 · ETag는 ①과 같음 (38장) |
| ③ redis-basics 폴더에서 `npm run peek` | 캐시 키의 남은 초와 JSON 글자 (39장) |
| ④ `curl -i http://localhost:8080/posts/no-such` | 404 — `글을 찾을 수 없습니다`, X-Cache 없음(없는 글은 Redis에 두지 않음) |
| ⑤ `curl -i -X POST http://localhost:8080/posts -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@new-post.json"` | 201 — 넷째 글 context-api |
| ⑥ `curl -i http://localhost:8080/posts/context-api` | 200 · MISS — 제목 「Context API — 함께 쓰는 값」 (41장) |
| ⑦ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@edit-post.json"` | 200 — 제목 「Context API — 전역 상태」 (41장) |
| ⑧ ⑥을 다시 | 200 · **HIT — 제목은 고치기 전 그대로**(Redis의 사본이 60초가 지날 때까지 남음 — 오늘 캐시의 한계, 41장) |
| ⑨ 서버 터미널에서 Ctrl + C → `npm start` → ①을 다시(①에서 60초 안에) | 200 · HIT — API 서버를 다시 켜도 Redis의 키는 남음 (40장) |
| ⑩ ①에서 60초가 지난 뒤 `npm run peek` → ①을 다시 | `TTL → -2` · `GET → null`(만료되어 지워짐) → 200 · MISS (40장) |
| ⑪ ⑥에서 60초가 지난 뒤 ⑥을 다시 | 200 · MISS — 고친 제목 「Context API — 전역 상태」 (41장) |
| ⑫ `curl -i -X DELETE http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰"` → ⑥을 다시 | 204 → **200 · HIT — 지운 글이 60초 동안 옴**(41장) |

- 고치거나 지운 글이 60초 동안 옛 글로 보이는 것은 오늘 코드가 고칠 때 캐시 키를 지우지 않기 때문입니다 — 지우는 일(캐시 무효화)은 DAY 60입니다. 수업 중에 바로 새 글을 보려면 60초를 기다리거나, 서버를 끄지 않고도 키가 사라질 때까지 기다립니다(키는 Redis에 있어 API 서버를 다시 켜도 남음).
- 글 목록(`GET /posts`)과 다른 주소는 캐시를 쓰지 않고 DAY 58처럼 MySQL에서 읽습니다.
- `/docs`(Swagger UI)와 Postman 컬렉션(요청 22)은 DAY 58과 같게 씁니다 — 컬렉션은 글 하나를 고치기 전에 읽지 않아(GET /posts/use-state는 고치지 않는 글, GET /posts/context-api는 지운 뒤에만 읽음 — 그 전에 캐시되지 않음) 캐시 때문에 검사 결과가 달라지지 않습니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `redis.ts` (두 폴더) | 3 · 6 | `import { env } from './env.ts'` · `export const redis = createClient({ url: env('REDIS_URL') });` — REDIS_URL 줄이 없으면 `env()`가 「Error: .env에서 REDIS_URL 값을 찾지 못함」으로 연결하기 전에 멈춤 (23 · 24 · 49장) |
| `redis.ts` (두 폴더) | 9~11 | `redis.on('error', …)` — 듣지 않으면 오류가 날 때 프로그램이 멈춤(node-redis README), message가 비어 있으면 code를 찍음 (23장) |
| `set-get.ts` | 4 · 7 · 10 · 24 | `await redis.connect()` · `redis.set(키, 값)` → 'OK' · `redis.get(키)` → 값 또는 null · `await redis.close()` (23 · 25장) |
| `json.ts` | 8~13 · 16 · 19 · 21~24 | `interface SamplePost` — 넣을 객체의 모양, `redis.set(key, JSON.stringify(post))`, `redis.get(key)`의 값은 `string \| null` → `if (text !== null)` 안에서 `const saved: SamplePost = JSON.parse(text)` (26 · 27장) |
| `del.ts` | 9 · 12 · 18 | `redis.exists(키)` → 1 · 0, `redis.del(키)` → 지운 수, `redis.del([키, 키])` — 여럿은 배열로 (28장) |
| `expire.ts` | 5 · 19 · 20 · 32~34 · 38 | `function wait(ms: number): Promise<void>`(DAY 17 35장의 함수에 타입을 적음), `redis.expire(키, 10)` · `redis.ttl(키)`, `redis.set(키, 값, { expiration: { type: 'EX', value: 60 } })`, 만료 없이 다시 SET (29 · 30장) |
| `study-blog-api/app.ts` | 9 · 68~70 | `import { redis }` · ⑨ `await redis.connect()` — 연결될 때까지 다시 시도하며 기다리고, 연결한 뒤에 listen (37 · 42장) |
| `study-blog-api/routes/posts.ts` | 10 · 14~16 | `import { redis }`, `const CACHE_SECONDS = 60` (36장) |
| `study-blog-api/routes/posts.ts` | 37~56 | ② 키 `study-blog:post:${slug}` → `redis.get(key)`(값은 `string \| null`) → 있으면(`if (cached)`) `X-Cache: HIT` · `JSON.parse` → 없으면 `Post.findOne` → 404 또는 `redis.set(key, JSON.stringify(post), { expiration: … })` · `X-Cache: MISS` (36 · 46장) |
| `study-blog-api/openapi.json` | 219~223 | GET /posts/{slug} 200의 description과 `headers` — `X-Cache`(MISS · HIT) (46장) |

## 정한 것과 까닭

- **명령은 Node.js(node-redis)로** — 오늘 만든 데이터베이스(서울 · 무료)에서는 콘솔의 Redis Insight 웹이 「Redis Insight Web is not yet available in your selected region, tier, or configuration」으로 열리지 않았고(장표 20장), redis-cli와 Redis Insight 데스크톱은 따로 설치하는 프로그램입니다(Redis 문서 — redis-cli는 Redis를 설치하거나 Linux · macOS용 redis-cli만 설치). study-blog-api도 같은 node-redis를 쓰므로, 설치 없이 이미 있는 Node.js로 명령을 보냅니다. 두 도구는 장표에서 소개만 합니다.
- **연결은 주소 하나(REDIS_URL)로** — 콘솔의 Connect 창이 보여 주는 node-redis 코드는 사용자 · 비밀번호 · 호스트 · 포트를 따로 적지만, node-redis README가 같은 연결을 `createClient({ url })`로 받으므로 `.env` 한 줄로 둡니다(DAY 52 · 53의 .env처럼 비밀값은 코드 밖에). 값은 env.ts의 `env()`로 읽습니다 — 줄이 없으면 연결하기 전에 Error로 멈추므로, 빈 주소로 내 컴퓨터(localhost:6379)에 붙으려다 「Redis 오류 :」만 이어지는 일이 없습니다(장표 24 · 49장).
- **SET의 만료는 `expiration: { type: 'EX', value: 60 }`** — node-redis 6.4.0의 타입(SET.d.ts)이 `{ EX: 60 }`을 `@deprecated`로 적고 이 모양을 권합니다(옛 모양도 돌아는 감 — 장표 30장).
- **Redis에 연결하지 못하면 서버가 요청을 받지 않음** — app.ts ⑨에서 `await redis.connect()`가 끝난 뒤에 listen합니다(DAY 53의 ⑧ 데이터베이스 연결과 같은 자리). node-redis는 연결에 실패하면 다시 시도하며 기다리므로, Redis 주소 · 비밀번호가 틀리면 「Redis 오류 : …」가 이어지고 「요청을 기다립니다」가 찍히지 않습니다(장표 42장 — 실제 기록). 그때 서버 터미널의 오류 글을 보고 `.env`를 고쳐 다시 켭니다. 비교로 `await`를 뺀 판에서는 서버가 먼저 요청을 받고, 연결되지 않은 동안 글 하나 요청이 5초 뒤 500이었습니다(node-redis가 연결을 기다리는 명령을 5초 뒤 실패시킴 — 장표 42장). 서버가 켜진 뒤 Redis가 끊기면 글 하나 요청은 같은 까닭으로 500이 됩니다 — Redis가 끊겨도 MySQL로만 답하게 하는 일은 오늘 다루지 않습니다.
- **MISS · HIT는 응답 헤더 `X-Cache`로** — curl -i(DAY 50부터 씀)로 바로 보이고, 본문(`{ data }` — DAY 51 형식)은 바꾸지 않습니다. 서버 터미널의 morgan 줄(DAY 57)에 걸린 시간이, Sequelize의 `Executing …` 줄에 MySQL에 보낸 SQL이 찍혀 MISS와 HIT가 구분됩니다. `X-Cache`는 HTTP 표준 헤더가 아니라 수업에서 붙인 이름입니다(표준으로는 HTTP 캐시가 쓰는 `Cache-Status` — RFC 9211).
- **캐시는 글 하나(GET /posts/:slug)만, 60초** — 커리큘럼 「간단한 캐시 데이터를 저장」. 글 목록 캐시와 고칠 때 키를 지우는 일(캐시 무효화)은 DAY 60입니다. 60초는 수업에서 만료를 기다려 볼 수 있는 짧은 시간으로 정했습니다.
- **키 이름은 `study-blog:`로 시작** — Redis 문서(Keys and values)의 「종류:번호」 규칙. 같은 데이터베이스를 DAY 60에서도 쓰므로 겹치지 않게 앞말을 붙입니다.
- **openapi.json은 고치고, Postman 컬렉션은 그대로** — 응답 헤더가 하나 생겨 명세에 적었고(DAY 58 — 명세는 실제 응답과 같게), 상태 코드는 그대로라 컬렉션의 검사는 바뀌지 않습니다(위 「돌리는 차례」의 마지막 줄).
- **Redis의 값은 글자 — 모양은 interface로** — Redis에는 글자만 들어가고(GET의 값은 `string | null`), `JSON.parse`가 돌려주는 값의 타입은 any라 꺼낸 값의 모양을 tsc가 모릅니다. 그래서 json.ts는 넣을 객체의 모양을 `interface SamplePost`로 적고, null이 아닐 때만 `JSON.parse`해 `const saved: SamplePost`로 받습니다 — 객체를 그대로 SET(TS2345), null인지 보지 않고 JSON.parse(TS2345), 없는 속성(TS2551)을 tsc가 알려 줍니다(장표 27장 — 실제로 돌린 기록). tsc는 Redis에 실제로 든 글자의 모양까지 확인하지 않으므로 넣을 때와 꺼낼 때 같은 interface를 씁니다. routes/posts.ts ②도 `if (cached)`로 null이 아닐 때만 꺼낸 글자를 `JSON.parse`해 보냅니다.

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `node: .env: not found` | `.env`가 없음 — `.env.example`을 `.env`로 복사해 REDIS_URL을 적음 (장표 24장) |
| `Error: .env에서 REDIS_URL 값을 찾지 못함` (at env (…/env.ts:7:11)) | `.env`에 REDIS_URL 줄이 없음 — study-blog-api는 DAY 58의 `.env`를 그대로 쓰면 이 줄이 없음. 맨 끝에 `REDIS_URL=…` 한 줄을 더함 (24 · 49장) |
| `TypeError: Invalid URL` (at …/redis.ts:6:22, `input: '…'`) | REDIS_URL에 `{ }` 자리가 남았거나, 콘솔의 명령을 통째로(`redis-cli -u …`) 붙임 — `-u` 뒤의 주소만 (24 · 49장). 오류에 적은 주소가 그대로 찍히므로 화면을 남에게 보이지 않게 |
| `Redis 오류 : ECONNREFUSED`가 계속 | REDIS_URL이 내 컴퓨터(`redis://localhost:6379`)를 가리킴 — 이 컴퓨터에는 Redis가 없음. Redis Cloud의 주소로 (49장) |
| `Redis 오류 : connect ECONNREFUSED 127.0.0.1:6379`가 계속 | 그 주소에 Redis가 없음 — Redis Cloud의 주소로 (24 · 42장) |
| 「Redis 오류 :」가 계속 찍히고 「요청을 기다립니다」가 없음 | Redis에 연결하지 못함 — REDIS_URL의 호스트 · 포트 · 비밀번호를 확인(비밀번호 자리에 `*******`를 그대로 두지 않음) (42 · 49장) |
| `ClientClosedError: The client is closed` | `await redis.connect()` 없이 명령을 보냄 — tsc는 알려 주지 않음. 연결한 뒤에 명령 (49장) |
| 캐시 키의 TTL이 `-1` | 만료 옵션 없이 다시 SET함 — SET할 때마다 `expiration`을 함께 (30 · 49장) |
| 여러 키를 `redis.del('a', 'b')`로 지웠는데 하나만 지워짐 — `npm run typecheck`는 `error TS2554: Expected 1 arguments, but got 2.` | node-redis는 여럿을 배열로 받음 — `redis.del(['a', 'b'])` (28장) |
| `npm run typecheck`가 `error TS2345: Argument of type 'SamplePost' is not assignable to parameter of type 'number \| RedisArgument'.` | 객체를 `JSON.stringify` 없이 SET — 값 자리는 글자(또는 숫자) (26 · 27장) |
| `npm run typecheck`가 `error TS2345: Argument of type 'string \| null' is not assignable to parameter of type 'string'.` | GET한 값을 null인지 보지 않고 `JSON.parse` — `if (text !== null)` 안에서 (27장) |
| `npm run typecheck`가 `error TS2551: Property 'titel' does not exist on type 'SamplePost'. Did you mean 'title'?` | 꺼낸 값의 속성 이름을 잘못 씀 — interface에 적은 이름으로 (27장) |
| 고친 글을 읽었는데 옛 제목 · 지운 글이 200 | Redis의 사본이 60초가 지날 때까지 남음 — 오늘 캐시의 한계, DAY 60 캐시 무효화 (41장) |
| `Error: listen EADDRINUSE: address already in use :::8080` | DAY 58 서버나 다른 터미널의 서버가 8080을 쓰는 중 — 앞 서버를 Ctrl + C로 끔 (DAY 50) |

무료 데이터베이스는 14일 동안 명령이 하나도 오지 않으면 지워질 수 있습니다(Redis 지원 문서 「Preventing Database Deletion Due to Inactivity in Redis Cloud」). DAY 60까지 같은 데이터베이스를 씁니다.
## 오늘의 예제 — 수업용으로 지은 것

- 키 이름(`study-blog:greeting` · `study-blog:visits` · `study-blog:a` · `study-blog:b` · `study-blog:temp` · `study-blog:sample-post` · `study-blog:post:글의slug`)과 값(「안녕하세요」 · 「반갑습니다」 · 3 · 「첫째」 · 「둘째」 · 「잠깐 쓰는 값」 · 「60초 동안 쓰는 값」 · 「덮어쓴 값」)은 수업용으로 정한 것입니다. json.ts의 글 객체(SamplePost)는 DAY 43 posts.json의 첫 글에서 slug · title을 가져왔습니다.
- 글 셋 · 사람 넷 · 넷째 글 context-api와 고친 제목은 DAY 43 · 44 · 55 · 58 그대로입니다.
- 「Redis 오류 :」 「Redis에 연결했습니다」와 X-Cache의 MISS · HIT는 수업용으로 정한 글입니다. `ECONNREFUSED` · `Invalid URL` · `The client is closed`는 Node.js · node-redis가 만든 글입니다.
- Redis Cloud의 데이터베이스 이름 `study-blog-cache`와 지역(서울)은 강사 계정에서 만든 예입니다.
