# DAY 60 · Redis 활용

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day60 https://github.com/GoodPineApple/oz-react07.git day60
```

오늘 쓰는 것은 `day60/redis-basics` · `day60/study-blog-api` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `redis-basics/list.ts` | `npm run list` — 최근 본 글(List) : LPUSH(값 여럿은 배열) · LRANGE 0 -1 · LTRIM 0 2, TYPE과 WRONGTYPE 오류(catch의 err는 unknown — `err instanceof Error`로 확인한 뒤 message) (장표 11장) |
| `redis-basics/set.ts` | `npm run set` — 글의 태그(Set) : SADD(이미 있는 값은 0) · SMEMBERS(차례 없음) · SISMEMBER(1 · 0 — 타입은 number) · SINTER (12 · 16장) |
| `redis-basics/sorted-set.ts` | `npm run sorted-set` — 인기 글 순위(Sorted Set) : ZADD · ZINCRBY · ZRANGE … REV · WITHSCORES (13장) |
| `redis-basics/hash.ts` | `npm run hash` — 글 정보(Hash) : HSET(객체) · HGET · HINCRBY · HGETALL(값은 글자 — 타입도 string) (14 · 16장) |
| `redis-basics/keys.ts` | `npm run keys` — API가 Redis에 둔 `study-blog:` 키의 자료구조(TYPE)와 남은 시간(TTL) (36장) |
| `redis-basics/` 나머지 | DAY 59 그대로(redis.ts · set-get.ts · del.ts · expire.ts · json.ts · peek.ts · env.ts · tsconfig.json · package-lock.json · .env.example · .gitignore), package.json은 scripts 다섯 줄(`"list": "node --env-file=.env list.ts"` 등)만 더함 |
| `study-blog-api/routes/posts.ts` | `LIST_KEY` · `clearPostCache(slug: string)`, ① 글 목록 캐시(꺼낸 목록의 타입은 `InferAttributes<PostModel>[]`, 검색어 `q`는 꺼낸 목록에서 거름), ③ 쓰기 · ④ 고치기 · ⑤ 지우기 · ⑥ 그림 올리기 뒤 캐시 무효화 (20 · 21 · 47장) |
| `study-blog-api/routes/auth.ts` | `SESSION_SECONDS`, ② 로그인 — 세션 번호(crypto.randomUUID) · Redis 세션 키(1시간) · 토큰에 sid(`const payload: AuthUser = { id: user.id, sid: sid }`), ④ 로그아웃 `POST /auth/logout` (31 · 33 · 34 · 48장) |
| `study-blog-api/middlewares/auth.ts` | `interface AuthUser`에 `sid: string`을 더함, requireAuth가 async — 서명 · 만료 뒤 Payload에 숫자 id · 글자 sid가 있는지 typeof로 확인(없으면 401 「토큰이 올바르지 않습니다」), 그다음 Redis의 세션 키를 EXISTS로 확인, 없으면 401 (32 · 33 · 48장) |
| `study-blog-api/openapi.json` | `/auth/logout`(204 · 401), GET /posts의 `X-Cache` 헤더와 캐시 설명, 고치기 · 지우기 · 그림의 무효화 설명, 401 설명에 세션, info.description 「(DAY 50~60)」 (34장) |
| `study-blog-api/study-blog-api.postman_collection.json` | 끝에 「로그아웃 (204)」 · 「로그아웃한 토큰으로 내 정보 (401)」를 더함(요청 24) |
| `study-blog-api/` 나머지 | DAY 59 판 그대로(app.ts · redis.ts · db.ts · env.ts · models.ts · errors.ts · tsconfig.json · routes/users.ts · middlewares/limiter.ts · upload.ts · package.json · package-lock.json · .env.example · auth.sql · cover.sql · 본문 JSON · 그림) |

`node_modules` · `.env` · `uploads`는 들어 있지 않습니다.

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS. node가 .ts 파일의 타입 표시를 지우고 바로 실행합니다(DAY 52 9장).
2. **Redis Cloud** — DAY 59에 만든 무료 데이터베이스를 그대로 씁니다(새로 만들지 않음 — 계정마다 무료 데이터베이스는 하나). 약 14일 동안 명령이 하나도 오지 않으면 지워질 수 있어(DAY 59 18장 노트), 지워졌다면 DAY 59 README 「준비」 2 · 3대로 다시 만들고 REDIS_URL을 새로 적습니다.
3. **redis-basics** — `cd redis-basics` → `npm install`(「added 10 packages」 · 「found 0 vulnerabilities」 — DAY 59와 같음) → DAY 59의 `redis-basics/.env`를 복사하거나 `.env.example`을 `.env`로 복사해 같은 REDIS_URL을 적습니다(Windows cmd는 `copy .env.example .env`).
4. **study-blog-api** — `cd study-blog-api` → `npm install`(「added 149 packages」 — DAY 59와 같음, 새 패키지 없음). `.env`는 DAY 59의 `study-blog-api/.env`(TiDB 값 · JWT_SECRET · REDIS_URL)를 그대로 씁니다. 새 변수는 없습니다. DAY 59 폴더에서 이어 만든다면 npm install 없이 `routes/posts.ts` · `routes/auth.ts` · `middlewares/auth.ts` · `openapi.json` · Postman 컬렉션을 이 폴더와 같게 바꿉니다.
5. **테이블** — TiDB Cloud의 study_blog는 DAY 58 그대로입니다. 새로 실행할 SQL은 없습니다.
6. **타입 검사** — 두 폴더에서 `npm run typecheck`(tsc). 오류가 없으면 아무것도 찍지 않습니다(DAY 53 12장 — 오늘 코드는 두 폴더 모두 오류 0). node는 타입을 검사하지 않고 실행하므로 코드를 고친 뒤에는 따로 칩니다(16 · 33장 — 맞지 않게 쓴 판의 tsc 오류).

## redis-basics 돌리는 차례

redis-basics 폴더에서 칩니다. 파일마다 끝에서 자기 키를 지우고 연결을 닫습니다(keys.ts는 보기만 함).

| 명령 | 받는 것 (장표) |
|---|---|
| `npm run list` | `LPUSH … → 4`, `LRANGE … → [ 'use-state', 'custom-hook', 'use-effect', 'use-state' ]`(마지막에 넣은 글이 맨 앞 · 같은 값도), `LTRIM … → OK`, 다시 LRANGE → 앞의 셋, `TYPE … → list`, `GET … → WRONGTYPE Operation against a key holding the wrong kind of value` (11장) |
| `npm run set` | `SADD … react hook state → 3`, `SADD … react → 0`, SMEMBERS → react · hook · state(차례는 다를 수 있음), `SISMEMBER … hook → 1` · `effect → 0`, SINTER → react · hook (12장) |
| `npm run sorted-set` | `ZADD … → 3`, `ZINCRBY … 3 use-effect → 6`, `ZRANGE … 0 -1 REV → [ 'use-effect', 'use-state', 'custom-hook' ]`, WITHSCORES → `[ { value: 'use-effect', score: 6 }, { value: 'use-state', score: 5 } ]` (13장) |
| `npm run hash` | `HSET … → 3`, `HGET … author → 김하늘`, `HINCRBY … views 1 → 1`, HGETALL → `{ title: …, author: '김하늘', views: '1' }`, `info.views → 1 string` (14장) |
| `npm run keys` | study-blog-api를 켜고 요청한 뒤 — `study-blog:posts → string · TTL (60에서 줄어든 초)`, 로그인했다면 `study-blog:session:세션 번호 → string · TTL (3600에서 줄어든 초)` (36장) |

## study-blog-api 돌리는 차례

study-blog-api 폴더에서 `npm start`(코드를 고치면서 쓸 때는 `npm run dev`)로 켭니다. 「데이터베이스에 연결했습니다」 → 「Redis에 연결했습니다」 → 「http://localhost:8080 에서 요청을 기다립니다」가 찍히면 켜진 것입니다. 새 터미널에서 차례로 칩니다(Windows PowerShell 5.1은 `curl.exe`). 응답 헤더 `X-Cache`(MISS · HIT)와 상태 코드를 봅니다. `토큰`은 ④에서 받은 글자입니다.

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i http://localhost:8080/posts` | 200 · `X-Cache: MISS` — 글 셋, 서버 터미널에 SELECT … JOIN 줄 (22장) |
| ② ①을 한 번 더 | 200 · `X-Cache: HIT` — SQL 줄 없이 (22장) |
| ③ `curl -i "http://localhost:8080/posts?q=use"` | 200 · HIT — 같은 목록 키에서 꺼내 거름, 글 둘 (22장) |
| ④ `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "@login.json"` | 200 — 토큰(Payload에 id와 sid — 세션 번호), Redis에 `study-blog:session:세션 번호` 키가 1시간 (31장). 윤구름이 없으면 먼저 `/auth/signup`에 `@signup.json` |
| ⑤ redis-basics 폴더에서 `npm run keys` | 목록 키와 세션 키, 각각의 TTL (36장) |
| ⑥ `curl -i http://localhost:8080/auth/me -H "Authorization: Bearer 토큰"` | 200 — 윤구름 (35장) |
| ⑦ `curl -i -X POST http://localhost:8080/posts -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@new-post.json"` → ①을 다시 | 201 → 200 · **MISS — 글 넷**(글 쓰기가 목록 캐시를 지움) (23장) |
| ⑧ `curl -i http://localhost:8080/posts/context-api` 두 번 | MISS → HIT (23장) |
| ⑨ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@edit-post.json"` → ⑧을 다시 | 200 → 200 · **MISS — 새 제목 「Context API — 전역 상태」**(DAY 59는 HIT · 옛 제목) (24장) |
| ⑩ `curl -i -X DELETE http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰"` → ⑧을 다시 → ①을 다시 | 204 → **404**(DAY 59는 HIT 200) → MISS · 글 셋 (24장) |
| ⑪ 서버 터미널에서 Ctrl + C → `npm start` → ⑥을 다시 | 200 — 세션은 Redis에 있어 API 서버를 다시 켜도 로그인이 이어짐 (35장) |
| ⑫ `curl -i -X POST http://localhost:8080/auth/logout -H "Authorization: Bearer 토큰"` → ⑥을 다시 | 204 → **401 「로그인 세션이 없습니다. 다시 로그인하세요」**(같은 토큰) (34장) |
| ⑬ ⑤를 다시 → ④로 다시 로그인해 받은 새 토큰으로 ⑥ | 세션 키가 없음 → 200 (35 · 36장) |

- 목록 캐시와 글 하나 캐시는 60초(TTL) 뒤에도 저절로 사라집니다(DAY 59와 같음). 쓰기 라우트를 거치지 않고 TiDB Cloud의 SQL Editor에서 글을 직접 고치면 그 캐시는 60초가 지날 때까지 옛 값입니다(장표 25장).
- DAY 59까지 받은 토큰은 Payload에 세션 번호(sid)가 없어 401 「토큰이 올바르지 않습니다」입니다(requireAuth가 Redis에 묻기 전에 typeof로 확인 — 장표 33장) — ④로 다시 로그인합니다.
- `/docs`(Swagger UI)에 POST /auth/logout이 더해졌습니다. Postman 컬렉션(요청 24)은 DAY 58처럼 차례로 보냅니다. 끝의 「로그아웃 (204)」이 쓰던 토큰의 세션을 지우므로, 다시 돌릴 때는 처음부터 보내 「로그인 (200)」이 새 토큰을 받게 합니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `redis-basics/list.ts` | 8 · 11 · 13 · 16~22 | `redis.lPush(키, [ … ])` → 길이, `lRange(키, 0, -1)`, `lTrim(키, 0, 2)`, `type(키)`와 try · catch로 받은 WRONGTYPE — catch의 err는 unknown이라 `if (err instanceof Error)` 안에서 `err.message` (11장) |
| `redis-basics/set.ts` | 9 · 10 · 12 · 14 · 18 | `sAdd(키, [ … ])` → 새로 넣은 수, `sMembers` · `sIsMember` → 1 · 0(타입은 number — boolean이 아님), `sInter([키, 키])` (12 · 16장) |
| `redis-basics/sorted-set.ts` | 8~12 · 15 · 17 · 19 | `zAdd(키, [{ score, value }, …])`, `zIncrBy(키, 3, 값)` → 새 점수, `zRange(키, 0, -1, { REV: true })`, `zRangeWithScores` (13장) |
| `redis-basics/hash.ts` | 8~12 · 15 · 17 · 19 | `hSet(키, { … })`, `hGet`, `hIncrBy(키, 'views', 1)`, `hGetAll` → 객체(값은 글자 — 타입은 `{ [x: string]: string; }`, 숫자로 쓸 때는 `Number(info.views)`) (14 · 16장) |
| `redis-basics/keys.ts` | 8 · 11 · 12 | `redis.keys('study-blog:*')`(키가 많은 운영 데이터베이스에서는 쓰지 않음) · `type` · `ttl` (36장) |
| `study-blog-api/routes/posts.ts` | 17 · 19 · 22~24 | `CACHE_SECONDS = 60`, `LIST_KEY = 'study-blog:posts'`, `clearPostCache(slug: string)` — `redis.del([글 키, LIST_KEY])` (21 · 47장) |
| `study-blog-api/routes/posts.ts` | 34~56 | ① 목록 — `let posts: InferAttributes<PostModel>[]`(Redis에서 꺼낸 JSON은 모델이 아니라 글의 칸만 가진 모양), `redis.get(LIST_KEY)` → HIT면 JSON.parse, MISS면 findAll → `redis.set(LIST_KEY, …, { expiration })`, 마지막에 `typeof q === 'string'`이면 `q`로 거름 (20 · 47장) |
| `study-blog-api/routes/posts.ts` | 95 · 118 · 128 · 163 | ③ · ④ · ⑤ · ⑥에서 MySQL을 바꾼 다음 줄의 `await clearPostCache(…)` (21장) |
| `study-blog-api/routes/auth.ts` | 9 · 17 · 73~81 | `import type { AuthUser }`, `SESSION_SECONDS = 60 * 60`, `crypto.randomUUID()` → `redis.set('study-blog:session:' + sid, …, { expiration })` → `const payload: AuthUser = { id: user.id, sid: sid }` → `jwt.sign(payload, JWT_SECRET, { expiresIn: SESSION_SECONDS })` (31 · 33 · 48장) |
| `study-blog-api/routes/auth.ts` | 94~98 | ④ 로그아웃 — `redis.del('study-blog:session:' + req.user!.sid)`(!: requireAuth를 지나 user가 있음) → 204 (34 · 48장) |
| `study-blog-api/middlewares/auth.ts` | 11~15 · 28 · 45~52 · 54~60 | `interface AuthUser { id: number; sid: string; }`, `async function requireAuth`, Payload 확인 — 글자이거나 id가 숫자 · sid가 글자가 아니면 401 「토큰이 올바르지 않습니다」, `redis.exists(세션 키)` → 0이면 401, `req.user = { id, sid }` (32 · 33 · 48장) |
| `study-blog-api/openapi.json` | 142~153 | `/auth/logout`의 204 · 401 (34장) |

## 정한 것과 까닭

- **자료구조 예는 공부 노트로** — 최근 본 글(List), 글의 태그(Set), 조회수로 인기 글 순위(Sorted Set), 글 하나의 정보(Hash). String은 DAY 59(SET · GET)에서 했고 오늘 API의 캐시와 세션도 String이라 따로 파일을 두지 않았습니다. 명령은 DAY 59처럼 파일 하나에 차례로 적어 결과를 봅니다(Express 라우트를 더 만들지 않음).
- **글 목록 캐시는 키 하나(`study-blog:posts`)** — 글 목록은 DAY 53부터 findAll로 모두 읽은 뒤 JavaScript의 filter · includes로 검색어(`q`)를 걸렀습니다. 그래서 목록 전체를 키 하나에 두고, `?q=`는 꺼낸 목록에서 거릅니다(같은 키라 HIT). 검색어마다 키를 두면 글이 바뀔 때 지울 키를 모두 찾아야 해서 이렇게 했습니다. 글이 아주 많아지면 값이 커지는 한계가 있습니다.
- **캐시 무효화는 지우기** — 쓰기 · 고치기 · 지우기 · 그림 올리기에서 MySQL을 바꾼 다음 줄에 `clearPostCache`로 그 글의 키와 목록 키를 지웁니다. 고친 값을 Redis에 다시 쓰지 않고 다음 읽기가 채우게 합니다(Redis 문서 Cache-aside의 node-redis 예 — 「just delete the cache entry and let the next read repopulate it.」). TTL(60초)은 그대로 둡니다 — 무효화가 없는 변경(SQL Editor 등)도 60초 뒤에는 바뀝니다.
- **세션은 토큰 + Redis 키** — DAY 55의 JWT 로그인(Authorization 헤더 · requireAuth · GET /auth/me)을 그대로 두고, 로그인할 때 세션 번호(`crypto.randomUUID()` — DAY 30 14장 · DAY 56 21장)를 만들어 `study-blog:session:세션 번호` 키를 1시간 TTL로 SET하고(값은 사람 번호), 토큰의 Payload에 `sid`를 더했습니다. requireAuth는 서명 · 만료를 확인한 뒤 그 키가 있는지 EXISTS로 보고, 로그아웃(`POST /auth/logout` — 새 라우트)은 그 키를 지웁니다. 그래서 로그아웃한 토큰은 만료 전이라도 바로 401입니다 — DAY 55 29장 표의 로그아웃 줄(토큰 방식 「발급한 토큰은 만료까지 유효」, 세션 방식 「서버에서 세션을 지우면 바로 끝」)에서 토큰은 그대로 쓰고 로그아웃만 세션 방식으로 하는 방법입니다. Redis 문서(Session store)가 Node.js의 세션 저장소로 드는 express-session · connect-redis는 세션 ID를 쿠키로 주고받는데, DAY 55부터 로그인은 Authorization 헤더의 토큰이고 쿠키는 다루지 않아(DAY 55 29장 노트) 쓰지 않았습니다.
- **들어온 토큰은 typeof로 확인** — jwt.verify가 돌려주는 값의 타입은 `string | JwtPayload`이고, JwtPayload의 다른 칸은 any입니다(설치한 @types/jsonwebtoken 9.0.10의 `[key: string]: any`). `interface AuthUser`로 tsc가 확인하는 것은 로그인이 만드는 값의 모양이고(sid를 빠뜨리면 TS2741), 요청으로 들어온 토큰에 무엇이 들었는지는 실행 중에 typeof로 봅니다. 그래서 숫자 id와 글자 sid가 없는 토큰 — DAY 59까지 받은 토큰 — 은 Redis에 묻기 전에 401 「토큰이 올바르지 않습니다」입니다(장표 33장).
- **세션 시간 하나로** — `SESSION_SECONDS = 60 * 60`을 Redis 키의 TTL과 jwt.sign의 `expiresIn`에 함께 씁니다(jsonwebtoken README 「A numeric value is interpreted as a seconds count.」 — DAY 55의 `'1h'`와 같은 시간). 토큰과 세션이 함께 끝납니다.
- **명령의 반환 타입은 node-redis가 정함** — 자료구조 명령마다 돌려주는 값의 타입이 정해져 있습니다(SISMEMBER는 1 · 0인 number, HGETALL의 값은 string 등 — 장표 16장의 표는 설치한 redis 6.4.0에서 tsc로 본 기록). 그 값을 다른 타입의 변수에 넣으면 tsc가 알려 주고(TS2322), 숫자로 쓸 때는 `Number(…)`로 바꿉니다. 글 목록 캐시는 Redis에서 꺼낸 JSON이라 모델의 메서드가 없으므로 `InferAttributes<PostModel>[]`(글의 칸만 가진 타입)로 받습니다(20장).
- **세션 값은 String** — Redis 문서의 세션 예는 세션마다 Hash에 여러 필드를 두지만, 오늘 세션은 사람 번호 하나라 `SET … EX` 한 명령(저장과 만료를 함께)으로 했습니다.
- **express-rate-limit의 Redis 저장소는 쓰지 않음** — DAY 57 30장 노트(서버가 여러 대면 저장소를 함께)의 이야기입니다. 수업 서버는 한 대라 MemoryStore로 충분하고, Redis 저장소 패키지(rate-limit-redis 6.0.2)는 Redis에 connect한 뒤에 저장소를 만들도록 안내해(README) 지금의 app.ts 구조(⑨에서 connect — limiter.ts는 그보다 먼저 읽힘)를 바꿔야 합니다. 장표 35장 노트에 까닭을 적었습니다.
- **keys.ts의 KEYS** — Redis 문서가 운영 코드에는 쓰지 말라고 하는 명령이라(「Don't use KEYS in your regular application code.」) API 코드에는 넣지 않고, 키가 적은 수업용 데이터베이스를 들여다보는 파일에만 씁니다.
- **Persistence는 개념과 콘솔 화면으로** — 무료 판은 Data persistence를 켤 수 없어(Redis Cloud 문서) 실습하지 않고, RDB · AOF의 뜻과 데이터가 사라질 때 캐시(다시 채움) · 세션(다시 로그인)이 어떻게 되는지를 봅니다(장표 40~43장).
- **openapi.json · Postman 컬렉션은 고치고 .env.example은 그대로** — 새 경로(/auth/logout)와 새 응답 헤더(GET /posts의 X-Cache)를 명세에 적었고(DAY 58 — 명세는 실제 응답과 같게), 컬렉션에 로그아웃 둘을 더했습니다. 새 환경 변수는 없어 .env.example은 DAY 59 그대로입니다.

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| 글을 썼는데 목록에 없음 · 고친 제목이 안 보임 | 그 라우트에 `clearPostCache`가 없음 — 목록 키 · 글 키가 60초 동안 남음. ③ · ④ · ⑤ · ⑥ 모두에 있는지 봄 (장표 21 · 51장) |
| `WRONGTYPE Operation against a key holding the wrong kind of value` | 키의 자료구조와 다른 명령(List 키에 GET 등) — `TYPE 키`로 확인하고 키 이름으로 자료구조를 알 수 있게 지음 (11 · 15장) |
| GET /auth/me가 401 「로그인 세션이 없습니다. 다시 로그인하세요」 | 로그아웃한 토큰 · Redis의 세션 키가 사라짐 — 다시 로그인해 새 토큰으로 (32 · 34장) |
| GET /auth/me가 401 「토큰이 올바르지 않습니다」 | DAY 59까지 받은 토큰(Payload에 sid 없음) — Redis에 묻기 전에 401. 다시 로그인해 새 토큰으로 (33장) |
| SMEMBERS의 차례가 넣은 차례와 다름 | Set은 차례가 없음 — 차례가 필요하면 List · Sorted Set (12장) |
| HGETALL의 views가 `'1'`(글자) | Hash의 값은 글자(타입도 string) — 숫자로 쓸 때는 `Number(…)` (14 · 16장) |
| `npm run typecheck`가 `error TS18046: 'err' is of type 'unknown'.` | catch의 err는 unknown — `if (err instanceof Error)` 안에서 `err.message` (11장) |
| `npm run typecheck`가 `error TS2322: Type 'string' is not assignable to type 'number'.` | HGETALL로 꺼낸 값(글자)을 number 변수에 — `Number(info.views)`로 바꿈 (16장) |
| `npm run typecheck`가 `error TS2322: Type 'number' is not assignable to type 'boolean'.` | SISMEMBER의 결과(1 · 0)를 boolean 변수에 — 값의 타입은 number. 조건에 바로 쓰면 1은 참 · 0은 거짓 (16장) |
| `npm run typecheck`가 `error TS2741: Property 'sid' is missing in type '{ id: number; }' but required in type 'AuthUser'.` | 로그인의 payload에 sid를 빠뜨림 — `{ id: user.id, sid: sid }` (33장) |
| 「Redis 오류 :」가 이어지고 「요청을 기다립니다」가 없음 | REDIS_URL · 비밀번호 확인 — DAY 59 README 「자주 하는 실수」와 같음 |
| `Error: listen EADDRINUSE: address already in use :::8080` | DAY 59 서버 등 다른 서버가 8080을 쓰는 중 — 앞 서버를 Ctrl + C로 끔 |

## AWS에 올릴 때 (DAY 61~65)

DAY 62부터 이 API를 AWS의 서버(EC2)에 올립니다. 그 서버에도 `.env`의 값을 환경 변수로 주어야 하고, DAY 58까지의 변수(DB_HOST · DB_PORT · DB_USER · DB_PASSWORD · DB_NAME · DB_SSL · JWT_SECRET)에 **REDIS_URL이 하나 더** 있어야 Redis Cloud에 붙습니다.
## 오늘의 예제 — 수업용으로 지은 것

- 키 이름(`study-blog:recent` · `study-blog:tags:use-state` · `study-blog:tags:use-effect` · `study-blog:popular` · `study-blog:post-info:use-state` · `study-blog:posts` · `study-blog:session:세션 번호`)과 값(태그 react · hook · state · effect, 점수 5 · 3 · 4, 조회수 views)은 수업용으로 정한 것입니다. 글 slug · 제목 · 글쓴이 이름은 DAY 43 · 44의 study_blog 그대로입니다.
- 글 셋 · 사람 넷 · 넷째 글 context-api와 고친 제목, 로그인 본문(login.json)은 DAY 43 · 44 · 55 · 58 그대로입니다.
- 「로그인 세션이 없습니다. 다시 로그인하세요」와 X-Cache의 MISS · HIT는 수업용으로 정한 글입니다. `WRONGTYPE Operation against a key holding the wrong kind of value`는 Redis가 만든 글입니다.
