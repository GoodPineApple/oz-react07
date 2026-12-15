# DAY 53 · MySQL 연동 및 실습

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day53 https://github.com/GoodPineApple/oz-react07.git day53
```

오늘 쓰는 것은 `day53/study-blog-api` · `day53/study-blog-react` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/app.ts` | 서버 — DAY 51 판을 .ts로 옮기고 `import { sequelize }` · `import usersRouter`, ⑤ `app.use('/users', usersRouter)`, ⑧ `await sequelize.authenticate()`(연결을 확인한 뒤 listen)를 더함. 오류 처리 미들웨어의 매개변수에 타입(`HttpError` · `Request` · `Response` · `NextFunction`) (장표 12 · 15 · 53장) |
| `study-blog-api/db.ts` · `env.ts` | Sequelize로 MySQL에 연결 · `.env`의 값 꺼내기 — DAY 52 sequelize-blog의 파일 그대로, `.env`의 DB_SSL이 true면 TLS (13장) |
| `study-blog-api/models.ts` | 모델의 타입(`UserModel` · `PostModel`)과 모델 User · Post, 1 : N 관계(hasMany · belongsTo) — DAY 52 sequelize-blog의 파일 그대로 (14장) |
| `study-blog-api/routes/posts.ts` | 글 라우터 — 메모리 배열 대신 Post 모델 : GET /posts(?q=) · GET /posts/:slug · POST /posts · PATCH /posts/:slug · DELETE /posts/:slug, 요청 본문의 타입 `PostBody` (19~30 · 54~56장) |
| `study-blog-api/routes/users.ts` | 사용자 라우터(새 파일) — GET /users · GET /users/:id · POST /users · GET /users/:id/posts, 요청 본문의 타입 `UserBody` (33~37 · 57 · 58장) |
| `study-blog-api/middlewares/logger.ts` | 요청 로그 미들웨어 — DAY 51 판에 매개변수의 타입만 더함 (12장) |
| `study-blog-api/tsconfig.json` | tsc의 타입 검사 설정 — DAY 52 sequelize-blog의 파일 그대로(`noEmit` — 검사만 하고 .js를 만들지 않음) (12장) |
| `study-blog-api/.env.example` | TiDB Cloud 접속 정보의 이름(DB_HOST · DB_PORT · DB_USER · DB_PASSWORD · DB_NAME · DB_SSL) — DAY 52 sequelize-blog의 파일 그대로. 복사해 `.env`로 씀 (13장) |
| `study-blog-api/new-post.json` | POST로 보낼 넷째 글 — 글쓴이 user_id 2(이바다) (23장) |
| `study-blog-api/edit-post.json` | PATCH로 보낼 새 제목 「Context API — 전역 상태」 (27장) |
| `study-blog-api/new-user.json` | POST /users로 보낼 사람 — 정이슬 (34장) |
| `study-blog-api/no-user-post.json` | users에 없는 9번 사람의 글 — 외래키가 거절함 (25장) |
| `study-blog-api/package.json` | express · cors(DAY 51)에 sequelize · mysql2가 더해지고, devDependencies는 typescript · @types/node · @types/express · @types/cors. scripts는 `node --env-file=.env app.ts` · `node --env-file=.env --watch app.ts` · `tsc`(typecheck) (8 · 12 · 13 · 58장) |
| `study-blog-react/vite.config.ts` | Vite 개발 서버를 포트 3000에서 켬(`server: { port: 3000, strictPort: true }`) — study-blog-api의 cors가 허락한 출처 http://localhost:3000, 3000을 쓰는 중이면 다른 포트로 옮기지 않고 멈춤 (42장) |
| `study-blog-react/src/types.ts` | 화면이 쓰는 글의 타입 `interface Post` — slug · title · date · summary (43장) |
| `study-blog-react/src/api.ts` | API에 요청하는 함수 — 서버 주소 `http://localhost:8080`, `getPosts(q)`(GET /posts · ?q=) · `updateTitle(slug, title)`(PATCH /posts/:slug, JSON 본문), 응답의 `data`를 꺼내고 실패면 `error.message`로 오류. 돌려줄 값의 타입은 `Promise<Post[]>` · `Promise<Post>` (43 · 44장) |
| `study-blog-react/src/App.tsx` | 글 목록과 제목 검색 — `useState<Post[] \| null>(null)`, `useEffect`(의존성 `[q]`)로 그린 뒤 · 검색어를 보낼 때 GET, 받은 글을 `PostItem`으로 그림 (45장) |
| `study-blog-react/src/PostItem.tsx` | 글 하나와 「제목 고치기」 — props의 타입 `PostItemProps`, 저장하면 PATCH, 서버가 돌려준 글로 목록을 바꿈 (46장) |
| `study-blog-react/` 나머지 | `index.html` · `src/main.tsx` · `package.json` · `package-lock.json` · `tsconfig.json` · `tsconfig.app.json` · `tsconfig.node.json` · `.oxlintrc.json` · `public/`는 create-vite(react-ts 템플릿)로 만든 것(제목 · 언어를 고치고 scripts에 `typecheck`를 더함 — tsconfig는 DAY 41 todo-react와 같음), `src/index.css`는 화면 꾸밈, `README.md`는 켜는 차례. DAY 54에서도 이 폴더를 씁니다 |

`node_modules`와 `.env`는 들어 있지 않습니다. DAY 51 판의 `data/posts.json`(글은 이제 데이터베이스에 있음)과 `big-post.json`(오늘은 쓰지 않음)은 이 폴더에 넣지 않았습니다.

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS. node가 .ts 파일의 타입 표시를 지우고 바로 실행합니다(DAY 52 9장). Node.js 18처럼 낮은 판에서는 `npm start`가 `Unknown file extension ".ts"`로 멈추므로 `node -v`를 봅니다.
2. **TiDB Cloud** — DAY 44에 빌린 TiDB Cloud Starter 인스턴스에서 DAY 43 `study_blog.sql` → DAY 44 `blog_users.sql`을 SQL Editor로 실행해 둔 데이터베이스 study_blog(users 셋 · posts 셋, posts.user_id 외래키). DAY 52에서 쓴 것과 같습니다.
3. **패키지 받기(처음 한 번)** — 터미널에서 `cd study-blog-api` → `npm install`. package-lock.json에 적힌 express 5.3.0 · cors 2.8.6 · sequelize 6.37.8 · mysql2 3.24.6과, 타입 검사에 쓰는 typescript 7.0.2 · @types/node · @types/express 5.0.6 · @types/cors 2.8.19(devDependencies)를 함께 받습니다(「added 106 packages」). 경고 두 줄과 「2 moderate severity vulnerabilities」는 DAY 52와 같습니다(sequelize가 쓰는 dottie · uuid — `npm audit fix --force`는 sequelize를 3.30.0으로 바꾸므로 치지 않음). DAY 51 폴더에서 이어 만든다면 `npm install sequelize mysql2`와 `npm install -D typescript @types/node @types/express @types/cors`로 패키지를 더하고, DAY 52 sequelize-blog의 `tsconfig.json` · `env.ts` · `db.ts` · `models.ts`를 가져옵니다(장표 12장).
4. **.env 만들기(처음 한 번)** — `.env.example`을 `.env`로 복사하고(Windows cmd는 `copy .env.example .env`) `{ }` 자리에 TiDB Cloud Connect 창의 주소 · 접두사가 붙은 사용자 · 비밀번호를 적습니다(`DB_PORT=4000` · `DB_NAME=study_blog` · `DB_SSL=true`는 그대로). 내 컴퓨터에 설치한 MySQL이면 `.env.example` 맨 아래 주석의 값(127.0.0.1 · 3306 · root · `DB_SSL=false`)을 적습니다. DAY 52 sequelize-blog의 `.env`를 그대로 복사해 와도 됩니다.
5. **켜기** — `npm start`(또는 코드를 고치면서 쓸 때 `npm run dev`). `Executing (default): SELECT 1+1 AS result` → `데이터베이스에 연결했습니다` → `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것입니다. 그 뒤로 요청마다 Sequelize가 보낸 SQL(Executing 줄)과 요청 로그(`GET /posts 200 5ms` 같은 줄)가 찍힙니다.
6. **타입 검사** — `npm run typecheck`(tsc). 오류가 없으면 아무것도 찍지 않습니다(장표 12장). node는 타입을 검사하지 않으므로 타입이 틀려도 `npm start`는 켜집니다 — 코드를 고친 뒤에는 따로 칩니다.
7. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다. Windows PowerShell 5.1에서는 `curl.exe`로 칩니다(DAY 50과 같음). 본문은 파일로 보내고 `-d "@파일"`처럼 따옴표로 감쌉니다.
8. **React 화면 켜기(넷째 섹션)** — 서버를 켠 채 새 터미널에서 `cd study-blog-react` → `npm install`(처음 한 번 — react 19.3.1 · vite 8.4.2 · typescript 7.0.2 등, 「added 29 packages」) → `npm run dev` → 브라우저로 http://localhost:3000 (장표 47장). Vite도 .ts · .tsx의 타입 표시를 지워 브라우저에 줄 뿐 타입을 검사하지 않으므로, 화면 코드의 타입 검사는 `npm run typecheck`(tsc -b)로 합니다(43장). npm 11에서는 install 끝에 `npm warn install-scripts 1 package has install scripts …`(macOS에서만 받는 fsevents)가 찍히는데, 그대로 두어도 `npm run dev`는 켜집니다. 3000을 다른 프로그램(DAY 42의 공부 노트 등)이 쓰고 있으면 `Error: Port 3000 is already in use`로 멈추므로 그 프로그램을 먼저 끕니다. 끌 때는 그 터미널에서 Ctrl + C.

## 돌리는 차례

study-blog-api 폴더에서 켠 뒤, 새 터미널에서 차례로 칩니다. ⑧과 ⑨ 사이에는 서버 터미널에서 Ctrl + C로 끄고 `npm start`로 다시 켭니다 — 넣은 글이 데이터베이스에 남아 있는 것을 봅니다.

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i http://localhost:8080/posts` | 200 OK — `{"data":[…]}` 글 셋, 글마다 `"User":{"name":…}` (20장) |
| ② `curl -i "http://localhost:8080/posts?q=use"` | 200 OK — 제목에 use가 든 글 둘(use-state · use-effect) (20장) |
| ③ `curl -i http://localhost:8080/posts/use-state` | 200 OK — `"user_id":1,"User":{"name":"김하늘"}` (21장) |
| ④ `curl -i http://localhost:8080/posts/no-such` | 404 Not Found — `{"error":{"message":"글을 찾을 수 없습니다"}}` (21장) |
| ⑤ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@new-post.json"` | 201 Created — id 4가 붙은 context-api(user_id 2) (23장) |
| ⑥ ⑤를 한 번 더 | 409 Conflict — `{"error":{"message":"이미 있는 slug입니다"}}` (25장) |
| ⑦ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"error":{"message":"slug · title · date · summary가 필요합니다"}}` (23장) |
| ⑧ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@no-user-post.json"` | 400 Bad Request — `{"error":{"message":"없는 사용자입니다"}}` (25장) |
| (서버 터미널에서 Ctrl + C → `npm start`) | |
| ⑨ `curl -i http://localhost:8080/posts/context-api` | 200 OK — 다시 켠 서버에서도 넷째 글, `"User":{"name":"이바다"}` (29장) |
| ⑩ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Content-Type: application/json" -d "@edit-post.json"` | 200 OK — 제목이 「Context API — 전역 상태」, 서버 터미널에 `UPDATE \`posts\` SET \`title\`=? WHERE \`id\` = ?` (27장) |
| ⑪ `curl -i -X DELETE http://localhost:8080/posts/context-api` | 204 No Content — 본문 없음 (28장) |
| ⑫ `curl -i http://localhost:8080/posts/context-api` | 404 Not Found — 지운 글 (28장) |
| ⑬ `curl -i http://localhost:8080/users` | 200 OK — 김하늘 · 이바다 · 박별 (33장) |
| ⑭ `curl -i http://localhost:8080/users/1` | 200 OK — `{"data":{"id":1,"email":"sky@example.com","name":"김하늘"}}` (33장) |
| ⑮ `curl -i http://localhost:8080/users/9` | 404 Not Found — `{"error":{"message":"사용자를 찾을 수 없습니다"}}` (33장) |
| ⑯ `curl -i -X POST http://localhost:8080/users -H "Content-Type: application/json" -d "@new-user.json"` | 201 Created — `{"data":{"id":4,"email":"dew@example.com","name":"정이슬"}}` (34장) |
| ⑰ ⑯을 한 번 더 | 409 Conflict — `{"error":{"message":"이미 있는 email입니다"}}` (34장) |
| ⑱ `curl -i -X POST http://localhost:8080/users -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"error":{"message":"email과 name이 필요합니다"}}` (34장) |
| ⑲ `curl -i http://localhost:8080/users/1/posts` | 200 OK — 김하늘의 글 둘(use-state · use-effect) (35장) |
| ⑳ `curl -i http://localhost:8080/users/3/posts` | 200 OK — `{"data":[]}`(글이 없는 박별) (35장) |
| ㉑ `curl -i http://localhost:8080/users/9/posts` | 404 Not Found — `{"error":{"message":"사용자를 찾을 수 없습니다"}}` (35장) |
| ㉒ `curl -i http://localhost:8080/post/use-state` | 404 Not Found — `{"error":{"message":"없는 주소입니다"}}` (DAY 51의 ⑥) |

- ⑤에서 넣은 글은 ⑪에서 지우므로 끝까지 하면 posts는 다시 셋입니다. ⑯에서 넣은 정이슬은 지우는 주소가 없어 users에 남습니다 — 처음부터 다시 하려면 TiDB Cloud SQL Editor에서 `DELETE FROM users WHERE id = 4;`를 실행합니다(장표 61 · 62장).
- 넣은 글과 사람은 SQL Editor에서 `SELECT id, slug, title, user_id FROM posts;` · `SELECT * FROM users;`로도 보입니다(장표 61장 — API와 SQL Editor가 같은 데이터베이스를 봄).

### React 화면으로 확인 (넷째 섹션)

서버(`npm start`)와 화면(`npm run dev`)을 켜고 Chrome으로 http://localhost:3000을 엽니다. 서버 터미널에 찍히는 줄과 함께 봅니다.

| 화면에서 | 보이는 것 (장표) |
|---|---|
| 처음 연 화면 | 글 셋(use-state · use-effect · custom-hook). 서버 터미널에 `GET /posts 200`과 `GET /posts 304` — 개발 모드의 StrictMode가 effect를 한 번 더 실행하고, 두 번째는 본문이 같아 304 (48장) |
| 검색 칸에 `use` → 「검색」 | 글 둘(useState · useEffect), 서버 터미널에 `GET /posts?q=use 200` (48장) |
| 첫 글의 「제목 고치기」 → 「useState — 컴포넌트가 기억하는 값」 → 「저장」 | 서버 터미널에 `OPTIONS /posts/use-state 204`(사전 요청) → `UPDATE \`posts\` SET \`title\`=? WHERE \`id\` = ?` → `PATCH /posts/use-state 200` (49장) |
| 새로고침(F5) | 바뀐 제목이 그대로 — 데이터베이스에서 다시 읽음. SQL Editor의 `SELECT id, slug, title FROM posts;`에서도 1번 글의 title이 바뀜 (49장) |
| 서버를 끄고 연 화면 | 「글 목록을 받지 못했습니다 — Failed to fetch」, Console에 `net::ERR_CONNECTION_REFUSED` (50장) |

- 고친 제목은 같은 화면에서 처음 제목 「useState — 바뀌는 값을 기억하는 훅」으로 다시 고쳐 되돌립니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `app.ts` | 3 | `import type { Request, Response, NextFunction } from 'express'` — 타입만 가져오는 import, 실행할 때 지워짐 (12장) |
| `app.ts` | 5 · 8 | `import { sequelize } from './db.ts'` · `import usersRouter from './routes/users.ts'` — 가져오는 파일도 .ts까지 적음 (53장) |
| `app.ts` | 11 | `const PORT = Number(process.env.PORT \|\| 8080)` — 환경 변수의 값은 글자라 Number로 바꿈 (13장) |
| `app.ts` | 30~32 | ⑤ `app.use('/posts', postsRouter)` · `app.use('/users', usersRouter)` (33장) |
| `app.ts` | 39~50 | 오류의 모양 `interface HttpError extends Error { status?: number }`와 ⑦ 오류 처리 미들웨어의 매개변수 타입 (53장) |
| `app.ts` | 52~59 | ⑧ `await sequelize.authenticate()` → `console.log('데이터베이스에 연결했습니다')` → `app.listen` — 연결하지 못하면 listen까지 가지 않음 (15 · 16장) |
| `routes/posts.ts` | 4 | `import { User, Post } from '../models.ts'` (14 · 20장) |
| `routes/posts.ts` | 8~15 | 요청 본문의 타입 `interface PostBody` — 칸이 빠질 수 있어 모두 `?` (24장) |
| `routes/posts.ts` | 17~26 | ① `async (req, res)` · `await Post.findAll({ include, order })`로 글 전체를 읽고, `?q=`가 글자일 때(`typeof q === 'string'`)만 DAY 51처럼 `posts.filter((p) => p.title.includes(q))` — 대소문자를 가림 (20장) |
| `routes/posts.ts` | 28~38 | ② `await Post.findOne({ where: { slug: req.params.slug }, include: { model: User, attributes: ['name'] } })` — 없으면 null → 404 (21장) |
| `routes/posts.ts` | 40~58 | ③ `const { … }: PostBody = req.body ?? {}`, 넷(slug · title · date · summary)이 없으면 400, `const maxId: number \| null = await Post.max('id')`에 1을 더한 번호로 `Post.create`, 201 (23 · 24장) |
| `routes/posts.ts` | 59~68 | ③의 catch — `error instanceof UniqueConstraintError`면 409, `error instanceof ForeignKeyConstraintError`면 400, 그 밖에는 `throw error`(오류 처리 미들웨어 — 500). catch의 error는 unknown이라 instanceof로 확인 (25 · 30장) |
| `routes/posts.ts` | 71~82 | ④ `findOne`으로 찾고 보낸 칸만 바꾼 뒤 `await post.save()` — 바뀐 칸만 UPDATE (27장) |
| `routes/posts.ts` | 84~91 | ⑤ `await Post.destroy({ where: { slug: req.params.slug } })` — 지운 행 수가 0이면 404, 지웠으면 `res.status(204).end()` (28장) |
| `routes/users.ts` | 8~12 | 요청 본문의 타입 `interface UserBody` (34장) |
| `routes/users.ts` | 14~27 | ① `User.findAll({ order: [['id', 'ASC']] })` · ② `User.findByPk(req.params.id)` — 없으면 404 (33장) |
| `routes/users.ts` | 29~50 | ③ email · name이 없으면 400, `User.max('id')` + 1로 `User.create`, email이 겹치면 409(`instanceof UniqueConstraintError`) (34장) |
| `routes/users.ts` | 52~62 | ④ `User.findByPk(id, { include: { model: Post, attributes: […] }, order: [[Post, 'id', 'ASC']] })` → `res.json({ data: user.Posts })` (35 · 37장) |
| `db.ts` · `env.ts` · `models.ts` · `tsconfig.json` · `.env.example` | 전체 | DAY 52 sequelize-blog의 파일 그대로 (12 · 13 · 14장) |
| `study-blog-react/src/types.ts` | 3~8 | `export interface Post { slug; title; date; summary }` — 화면이 쓰는 네 칸 (43장) |
| `study-blog-react/src/api.ts` | 4 · 8~13 | `const API = "http://localhost:8080"` · `request` — `fetch` → `response.json()` → `response.ok`가 아니면 `throw new Error(body.error.message)`, 성공이면 `body.data` (44장) |
| `study-blog-react/src/api.ts` | 16 · 21~27 | `getPosts(q: string): Promise<Post[]>` · `updateTitle(slug: string, title: string): Promise<Post>` — `method: "PATCH"` · `headers: { "Content-Type": "application/json" }` · `body: JSON.stringify({ title })` (43 · 44장) |
| `study-blog-react/src/App.tsx` | 7 | `useState<Post[] \| null>(null)` — 받기 전에는 null (43 · 45장) |
| `study-blog-react/src/App.tsx` | 12~23 | `useEffect` 안의 `async function loadPosts()` — `setPosts(await getPosts(q))`, 의존성 `[q]`, catch에서 `error instanceof Error` (45장) |
| `study-blog-react/src/App.tsx` | 31~34 | `handleSaved(saved: Post)` — `if (!posts) return;`(null일 수 있음) 뒤 `posts.map`으로 그 글만 바꿈 (45장) |
| `study-blog-react/src/PostItem.tsx` | 6~9 | props의 타입 `interface PostItemProps { post: Post; onSaved: (saved: Post) => void }` (43장) |
| `study-blog-react/src/PostItem.tsx` | 22~32 | `handleSave` — `await updateTitle(post.slug, draft)` → `onSaved(saved)` (46장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `node: .env: not found` — 서버가 켜지지 않음 | `.env`를 만들지 않음 — `.env.example`을 `.env`로 복사해 값을 적음 (장표 16장) |
| `HostNotFoundError [SequelizeHostNotFoundError]: getaddrinfo ENOTFOUND {host}` 뒤 서버가 꺼짐 | `.env`를 복사만 하고 `{ }` 자리에 값을 적지 않음 — Connect 창의 값을 적음 (16장) |
| `SequelizeAccessDeniedError: Access denied for user …` 뒤 서버가 꺼짐 | `.env`의 사용자 · 비밀번호가 틀림 — 「요청을 기다립니다」가 찍히지 않음 (16장) |
| `SequelizeConnectionRefusedError: connect ECONNREFUSED …` 뒤 서버가 꺼짐 | `.env`의 주소 · 포트에 데이터베이스 서버가 없음 — 내 컴퓨터의 MySQL이면 켜져 있는지, 포트가 3306인지 (16장 노트) |
| TiDB Cloud에 붙지 않음 | `.env`를 Connect 창과 비교 — `DB_PORT=4000`(3306이 아님) · `DB_USER` 앞의 접두사 · `DB_SSL=true`(TLS 필수) · Generate Password로 만든 비밀번호 · 허용된 IP (DAY 52 18 · 55장) |
| `SequelizeConnectionError: self-signed certificate in certificate chain` | 내 컴퓨터의 MySQL에 `DB_SSL=true`로 붙음 — 로컬은 `DB_SSL=false` (DAY 52 18장) |
| `npm start`가 `Unknown file extension ".ts"`로 멈춤 | Node.js가 낮은 판 — `node -v`로 보고 DAY 27에 설치한 26으로 켬 |
| 타입이 틀렸는데 `npm start`는 켜짐 | node는 타입 표시를 지우고 실행만 함 — 타입 검사는 `npm run typecheck` (12장) |
| `npm run typecheck`가 `TS2322: Type 'string \| undefined' is not assignable to type 'string'.` | 요청 본문의 칸을 검사하지 않고 모델에 넣음 — ③의 if에서 넷을 모두 검사 (24장) |
| `npm run typecheck`가 `TS18046: 'error' is of type 'unknown'.` | catch의 error에서 `.name` · `.message`를 바로 읽음 — `instanceof`로 확인한 뒤 씀 (25장) |
| `npm run typecheck`가 `TS2365: Operator '+' cannot be applied to types '{}' and 'number'.` | `Post.max('id')`의 결과에 타입을 적지 않음 — `const maxId: number \| null` (23장) |
| 응답이 `{"data":{}}` — 없는 글도 200 | 모델 메서드 앞의 `await`를 빠뜨림 — 결과 대신 Promise를 응답함, 요청 로그가 Executing 줄보다 먼저 찍힘. tsc로는 찾지 못함 (22 · 62장) |
| POST /users가 처음부터 409 `이미 있는 email입니다` | 앞서 넣은 정이슬이 users에 남아 있음 — SQL Editor에서 `DELETE FROM users WHERE id = 4;` (34 · 62장) |
| 500 `서버에서 오류가 났습니다` — 서버 터미널에 Sequelize 오류의 스택 | 라우트에서 데이터베이스에 닿지 못했거나 생각하지 못한 오류 — 터미널의 오류 이름을 읽음 (30장) |
| 글을 넣었는데 응답에 sections · sources가 없음 | 오늘 모델은 users · posts 둘 — 소제목 · 참고 문서는 DAY 43의 sections · sources 표에 있음 (20장 노트) |
| `Error: listen EADDRINUSE: address already in use :::8080` | DAY 51 서버나 다른 터미널의 서버가 8080을 쓰는 중 — 앞 서버를 Ctrl + C로 끔 (DAY 50) |
| React 화면에 「글 목록을 받지 못했습니다 — Failed to fetch」, Console에 `net::ERR_CONNECTION_REFUSED` | study-blog-api가 꺼져 있음 — 터미널에서 `npm start` (장표 50장) |
| 같은 글에 Console은 `… has been blocked by CORS policy …` | 화면을 3000이 아닌 주소(예: http://localhost:3001 · 5173)에서 엶 — 서버의 cors가 허락한 출처는 http://localhost:3000 (50장) |
| `npm run dev`가 `Error: Port 3000 is already in use`로 멈춤 | 3000을 다른 프로그램(DAY 42의 공부 노트 등)이 쓰는 중 — 끄고 다시 (vite.config.ts의 strictPort, 50장) |
| study-blog-react의 `npm run typecheck`가 `TS2551: Property 'titel' does not exist on type 'Post'.` | 글의 칸 이름을 틀리게 씀 — types.ts의 `interface Post`와 맞춤 (43장) |

## 오늘의 예제 — 수업용으로 지은 것

- 글 셋은 DAY 43 study_blog.sql, 사람 셋(김하늘 · 이바다 · 박별)은 DAY 44 blog_users.sql 그대로입니다. 넣고 고치고 지우는 넷째 글 「Context API — 함께 쓰는 값」 → 「Context API — 전역 상태」(user_id 2)는 DAY 44 queries.sql ③ · ④, DAY 51 · 52와 같은 값입니다.
- 넣어 보는 사람 정이슬(dew@example.com)과 `no-user-post.json`의 「글쓴이가 없는 글」(user_id 9), `no-such` · `users/9` · `post/use-state`(없는 글 · 없는 사람 · 틀린 주소)는 수업용으로 지은 값입니다.
- 응답 메시지(「글을 찾을 수 없습니다」 · 「slug · title · date · summary가 필요합니다」 · 「이미 있는 slug입니다」 · 「없는 사용자입니다」 · 「사용자를 찾을 수 없습니다」 · 「email과 name이 필요합니다」 · 「이미 있는 email입니다」 · 「없는 주소입니다」 · 「서버에서 오류가 났습니다」)와 「데이터베이스에 연결했습니다」는 수업용으로 정한 것입니다. Executing 줄과 Sequelize 오류의 이름 · 글, tsc의 오류 글은 Sequelize · MySQL · TypeScript가 만든 글입니다.
