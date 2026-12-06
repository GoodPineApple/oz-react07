# DAY 53 · MySQL 연동 및 실습

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day53 https://github.com/GoodPineApple/oz-react07.git day53
```

오늘 쓰는 것은 `day53/study-blog-api` · `day53/study-blog-react` 입니다(장표 7장). 앞 수업의 폴더도 함께 들어 있습니다.

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/app.js` | 서버 — DAY 51 판에 `import { sequelize }` · `import usersRouter`, ⑤ `app.use('/users', usersRouter)`, ⑧ `await sequelize.authenticate()`(연결을 확인한 뒤 listen)를 더함 (장표 13 · 45장) |
| `study-blog-api/db.js` | Sequelize로 MySQL에 연결 — DAY 52 sequelize-blog의 파일 그대로, `.env`의 DB_SSL이 true면 TLS (11장) |
| `study-blog-api/models.js` | 모델 User · Post와 1 : N 관계(hasMany · belongsTo) — DAY 52 sequelize-blog의 파일 그대로 (12장) |
| `study-blog-api/routes/posts.js` | 글 라우터 — 메모리 배열 대신 Post 모델 : GET /posts(?q=) · GET /posts/:slug · POST /posts · PATCH /posts/:slug · DELETE /posts/:slug (17~23 · 46~48장) |
| `study-blog-api/routes/users.js` | 사용자 라우터(새 파일) — GET /users · GET /users/:id · POST /users · GET /users/:id/posts (28~30 · 49 · 50장) |
| `study-blog-api/middlewares/logger.js` | 요청 로그 미들웨어 — DAY 51 그대로 |
| `study-blog-api/.env.example` | TiDB Cloud 접속 정보의 이름(DB_HOST · DB_PORT · DB_USER · DB_PASSWORD · DB_NAME · DB_SSL) — DAY 52 sequelize-blog의 파일 그대로. 복사해 `.env`로 씀 (11장) |
| `study-blog-api/new-post.json` | POST로 보낼 넷째 글 — 글쓴이 user_id 2(이바다) (20장) |
| `study-blog-api/edit-post.json` | PATCH로 보낼 새 제목 「Context API — 전역 상태」 (22장) |
| `study-blog-api/new-user.json` | POST /users로 보낼 사람 — 정이슬 (29장) |
| `study-blog-api/no-user-post.json` | users에 없는 9번 사람의 글 — 외래키가 거절함 (21장) |
| `study-blog-api/package.json` | express · cors(DAY 51)에 sequelize · mysql2가 더해짐, scripts는 `node --env-file=.env app.js` · `node --env-file=.env --watch app.js` (7 · 11 · 50장) |
| `study-blog-react/vite.config.js` | Vite 개발 서버를 포트 3000에서 켬(`server: { port: 3000, strictPort: true }`) — study-blog-api의 cors가 허락한 출처 http://localhost:3000, 3000을 쓰는 중이면 다른 포트로 옮기지 않고 멈춤 (36장) |
| `study-blog-react/src/api.js` | API에 요청하는 함수 — 서버 주소 `http://localhost:8080`, `getPosts(q)`(GET /posts · ?q=) · `updateTitle(slug, title)`(PATCH /posts/:slug, JSON 본문), 응답의 `data`를 꺼내고 실패면 `error.message`로 오류 (37장) |
| `study-blog-react/src/App.jsx` | 글 목록과 제목 검색 — `useEffect`(의존성 `[q]`)로 그린 뒤 · 검색어를 보낼 때 GET, 받은 글을 `PostItem`으로 그림 (38장) |
| `study-blog-react/src/PostItem.jsx` | 글 하나와 「제목 고치기」 — 저장하면 PATCH, 서버가 돌려준 글로 목록을 바꿈 (39장) |
| `study-blog-react/` 나머지 | `index.html` · `src/main.jsx` · `package.json` · `package-lock.json` · `.oxlintrc.json` · `public/`는 create-vite(react 템플릿)로 만든 그대로(제목 · 언어만 고침), `src/index.css`는 화면 꾸밈, `README.md`는 켜는 차례. DAY 54 브랜치에도 똑같이 들어 있습니다 |

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS.
2. **TiDB Cloud** — DAY 44에 빌린 TiDB Cloud Starter 인스턴스에서 DAY 43 `study_blog.sql` → DAY 44 `blog_users.sql`을 SQL Editor로 실행해 둔 데이터베이스 study_blog(users 셋 · posts 셋, posts.user_id 외래키). DAY 52에서 쓴 것과 같습니다.
3. **패키지 받기(처음 한 번)** — 터미널에서 `cd study-blog-api` → `npm install`. package-lock.json에 적힌 express 5.3.0 · cors 2.8.6 · sequelize 6.37.8 · mysql2 3.24.6과 함께 쓰는 패키지를 받습니다(「added 94 packages」). 경고 두 줄과 「2 moderate severity vulnerabilities」는 DAY 52와 같습니다(sequelize가 쓰는 uuid 8.3.2 — `npm audit fix --force`는 sequelize를 3.30.0으로 바꾸므로 치지 않음). DAY 51 폴더에서 이어 만든다면 `npm install sequelize mysql2`로 두 패키지를 더합니다(「added 27 packages」).
4. **.env 만들기(처음 한 번)** — `.env.example`을 `.env`로 복사하고(Windows cmd는 `copy .env.example .env`) `{ }` 자리에 TiDB Cloud Connect 창의 주소 · 접두사가 붙은 사용자 · 비밀번호를 적습니다(`DB_PORT=4000` · `DB_NAME=study_blog` · `DB_SSL=true`는 그대로). 내 컴퓨터에 설치한 MySQL이면 `.env.example` 맨 아래 주석의 값(127.0.0.1 · 3306 · root · `DB_SSL=false`)을 적습니다. DAY 52 sequelize-blog의 `.env`를 그대로 복사해 와도 됩니다.
5. **켜기** — `npm start`(또는 코드를 고치면서 쓸 때 `npm run dev`). `Executing (default): SELECT 1+1 AS result` → `데이터베이스에 연결했습니다` → `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것입니다. 그 뒤로 요청마다 Sequelize가 보낸 SQL(Executing 줄)과 요청 로그(`GET /posts 200 5ms` 같은 줄)가 찍힙니다.
6. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다. Windows PowerShell 5.1에서는 `curl.exe`로 칩니다(DAY 50과 같음). 본문은 파일로 보내고 `-d "@파일"`처럼 따옴표로 감쌉니다.
7. **React 화면 켜기(넷째 섹션)** — 서버를 켠 채 새 터미널에서 `cd study-blog-react` → `npm install`(처음 한 번 — react 19.3.1 · vite 8.4.1 등, 「added 25 packages」) → `npm run dev` → 브라우저로 http://localhost:3000 (장표 40장). npm 11에서는 install 끝에 `npm warn install-scripts 1 package has install scripts …`(macOS에서만 받는 fsevents)가 찍히는데, 그대로 두어도 `npm run dev`는 켜집니다. 3000을 다른 프로그램(DAY 42의 공부 노트 등)이 쓰고 있으면 `Error: Port 3000 is already in use`로 멈추므로 그 프로그램을 먼저 끕니다. 끌 때는 그 터미널에서 Ctrl + C.

## 돌리는 차례

study-blog-api 폴더에서 켠 뒤, 새 터미널에서 차례로 칩니다. ⑧과 ⑨ 사이에는 서버 터미널에서 Ctrl + C로 끄고 `npm start`로 다시 켭니다 — 넣은 글이 데이터베이스에 남아 있는 것을 봅니다.

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i http://localhost:8080/posts` | 200 OK — `{"data":[…]}` 글 셋, 글마다 `"User":{"name":…}` (18장) |
| ② `curl -i "http://localhost:8080/posts?q=use"` | 200 OK — 제목에 use가 든 글 둘(use-state · use-effect) (18장) |
| ③ `curl -i http://localhost:8080/posts/use-state` | 200 OK — `"user_id":1,"User":{"name":"김하늘"}` (19장) |
| ④ `curl -i http://localhost:8080/posts/no-such` | 404 Not Found — `{"error":{"message":"글을 찾을 수 없습니다"}}` (19장) |
| ⑤ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@new-post.json"` | 201 Created — id 4가 붙은 context-api(user_id 2) (20장) |
| ⑥ ⑤를 한 번 더 | 409 Conflict — `{"error":{"message":"이미 있는 slug입니다"}}` (21장) |
| ⑦ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"error":{"message":"slug · title · date · summary가 필요합니다"}}` (20장) |
| ⑧ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@no-user-post.json"` | 400 Bad Request — `{"error":{"message":"없는 사용자입니다"}}` (21장) |
| (서버 터미널에서 Ctrl + C → `npm start`) | |
| ⑨ `curl -i http://localhost:8080/posts/context-api` | 200 OK — 다시 켠 서버에서도 넷째 글, `"User":{"name":"이바다"}` (24장) |
| ⑩ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Content-Type: application/json" -d "@edit-post.json"` | 200 OK — 제목이 「Context API — 전역 상태」, 서버 터미널에 `UPDATE \`posts\` SET \`title\`=? WHERE \`id\` = ?` (22장) |
| ⑪ `curl -i -X DELETE http://localhost:8080/posts/context-api` | 204 No Content — 본문 없음 (23장) |
| ⑫ `curl -i http://localhost:8080/posts/context-api` | 404 Not Found — 지운 글 (23장) |
| ⑬ `curl -i http://localhost:8080/users` | 200 OK — 김하늘 · 이바다 · 박별 (28장) |
| ⑭ `curl -i http://localhost:8080/users/1` | 200 OK — `{"data":{"id":1,"email":"sky@example.com","name":"김하늘"}}` (28장) |
| ⑮ `curl -i http://localhost:8080/users/9` | 404 Not Found — `{"error":{"message":"사용자를 찾을 수 없습니다"}}` (28장) |
| ⑯ `curl -i -X POST http://localhost:8080/users -H "Content-Type: application/json" -d "@new-user.json"` | 201 Created — `{"data":{"id":4,"email":"dew@example.com","name":"정이슬"}}` (29장) |
| ⑰ ⑯을 한 번 더 | 409 Conflict — `{"error":{"message":"이미 있는 email입니다"}}` (29장) |
| ⑱ `curl -i -X POST http://localhost:8080/users -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"error":{"message":"email과 name이 필요합니다"}}` (29장) |
| ⑲ `curl -i http://localhost:8080/users/1/posts` | 200 OK — 김하늘의 글 둘(use-state · use-effect) (30장) |
| ⑳ `curl -i http://localhost:8080/users/3/posts` | 200 OK — `{"data":[]}`(글이 없는 박별) (30장) |
| ㉑ `curl -i http://localhost:8080/users/9/posts` | 404 Not Found — `{"error":{"message":"사용자를 찾을 수 없습니다"}}` (30장) |
| ㉒ `curl -i http://localhost:8080/post/use-state` | 404 Not Found — `{"error":{"message":"없는 주소입니다"}}` (DAY 51의 ⑥) |

- ⑤에서 넣은 글은 ⑪에서 지우므로 끝까지 하면 posts는 다시 셋입니다. ⑯에서 넣은 정이슬은 지우는 주소가 없어 users에 남습니다 — 처음부터 다시 하려면 TiDB Cloud SQL Editor에서 `DELETE FROM users WHERE id = 4;`를 실행합니다(장표 53 · 54장).
- 넣은 글과 사람은 SQL Editor에서 `SELECT id, slug, title, user_id FROM posts;` · `SELECT * FROM users;`로도 보입니다(장표 53장 — API와 SQL Editor가 같은 데이터베이스를 봄).

### React 화면으로 확인 (넷째 섹션)

서버(`npm start`)와 화면(`npm run dev`)을 켜고 Chrome으로 http://localhost:3000을 엽니다. 서버 터미널에 찍히는 줄과 함께 봅니다.

| 화면에서 | 보이는 것 (장표) |
|---|---|
| 처음 연 화면 | 글 셋(use-state · use-effect · custom-hook). 서버 터미널에 `GET /posts 200`과 `GET /posts 304` — 개발 모드의 StrictMode가 effect를 한 번 더 실행하고, 두 번째는 본문이 같아 304 (41장) |
| 검색 칸에 `use` → 「검색」 | 글 둘(useState · useEffect), 서버 터미널에 `GET /posts?q=use 200` (41장) |
| 첫 글의 「제목 고치기」 → 「useState — 컴포넌트가 기억하는 값」 → 「저장」 | 서버 터미널에 `OPTIONS /posts/use-state 204`(사전 요청) → `UPDATE \`posts\` SET \`title\`=? WHERE \`id\` = ?` → `PATCH /posts/use-state 200` (42장) |
| 새로고침(F5) | 바뀐 제목이 그대로 — 데이터베이스에서 다시 읽음. SQL Editor의 `SELECT id, slug, title FROM posts;`에서도 1번 글의 title이 바뀜 (42장) |
| 서버를 끄고 연 화면 | 「글 목록을 받지 못했습니다 — Failed to fetch」, Console에 `net::ERR_CONNECTION_REFUSED` (43장) |

- 고친 제목은 같은 화면에서 처음 제목 「useState — 바뀌는 값을 기억하는 훅」으로 다시 고쳐 되돌립니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `app.js` | 4 · 7 | `import { sequelize } from './db.js'` · `import usersRouter from './routes/users.js'` (45장) |
| `app.js` | 29~31 | ⑤ `app.use('/posts', postsRouter)` · `app.use('/users', usersRouter)` (28장) |
| `app.js` | 46~53 | ⑧ `await sequelize.authenticate()` → `console.log('데이터베이스에 연결했습니다')` → `app.listen` — 연결하지 못하면 listen까지 가지 않음 (13 · 14장) |
| `routes/posts.js` | 3 | `import { User, Post } from '../models.js'` (18장) |
| `routes/posts.js` | 7~16 | ① `async (req, res)` · `await Post.findAll({ include, order })`로 글 전체를 읽고, `?q=`가 있으면 DAY 51처럼 `posts.filter((p) => p.title.includes(q))` — 대소문자를 가림 (18장) |
| `routes/posts.js` | 18~28 | ② `await Post.findOne({ where: { slug: req.params.slug }, include: { model: User, attributes: ['name'] } })` — 없으면 null → 404 (19장) |
| `routes/posts.js` | 30~48 | ③ 넷(slug · title · date · summary)이 없으면 400, `await Post.max('id')`에 1을 더한 번호로 `Post.create`, 201 (20장) |
| `routes/posts.js` | 49~58 | ③의 catch — `error.name`이 `SequelizeUniqueConstraintError`면 409, `SequelizeForeignKeyConstraintError`면 400, 그 밖에는 `throw error`(오류 처리 미들웨어 — 500) (21 · 25장) |
| `routes/posts.js` | 61~72 | ④ `findOne`으로 찾고 보낸 칸만 바꾼 뒤 `await post.save()` — 바뀐 칸만 UPDATE (22장) |
| `routes/posts.js` | 74~81 | ⑤ `await Post.destroy({ where: { slug: req.params.slug } })` — 지운 행 수가 0이면 404, 지웠으면 `res.status(204).end()` (23장) |
| `routes/users.js` | 7~20 | ① `User.findAll({ order: [['id', 'ASC']] })` · ② `User.findByPk(req.params.id)` — 없으면 404 (28장) |
| `routes/users.js` | 22~43 | ③ email · name이 없으면 400, `User.max('id')` + 1로 `User.create`, email이 겹치면 409 (29장) |
| `routes/users.js` | 45~55 | ④ `User.findByPk(id, { include: { model: Post, attributes: […] }, order: [[Post, 'id', 'ASC']] })` → `res.json({ data: user.Posts })` (30 · 31장) |
| `db.js` · `models.js` · `.env.example` | 전체 | DAY 52 sequelize-blog의 파일 그대로 (11 · 12장) |
| `study-blog-react/src/api.js` | 2 · 5~10 | `const API = "http://localhost:8080"` · `request` — `fetch` → `response.json()` → `response.ok`가 아니면 `throw new Error(body.error.message)`, 성공이면 `body.data` (37장) |
| `study-blog-react/src/api.js` | 17~24 | `updateTitle` — `method: "PATCH"` · `headers: { "Content-Type": "application/json" }` · `body: JSON.stringify({ title })` (37장) |
| `study-blog-react/src/App.jsx` | 11~21 | `useEffect` 안의 `async function loadPosts()` — `setPosts(await getPosts(q))`, 의존성 `[q]` (38장) |
| `study-blog-react/src/PostItem.jsx` | 15~25 | `handleSave` — `await updateTitle(post.slug, draft)` → `onSaved(saved)` (39장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `node: .env: not found` — 서버가 켜지지 않음 | `.env`를 만들지 않음 — `.env.example`을 `.env`로 복사해 값을 적음 (장표 14장) |
| `SequelizeAccessDeniedError: Access denied for user …` 뒤 서버가 꺼짐 | `.env`의 사용자 · 비밀번호가 틀림 — 「요청을 기다립니다」가 찍히지 않음 (14장) |
| `SequelizeConnectionRefusedError: connect ECONNREFUSED …` 뒤 서버가 꺼짐 | `.env`의 주소 · 포트에 데이터베이스 서버가 없음 — 내 컴퓨터의 MySQL이면 켜져 있는지, 포트가 3306인지 (14장 노트) |
| TiDB Cloud에 붙지 않음 | `.env`를 Connect 창과 비교 — `DB_PORT=4000`(3306이 아님) · `DB_USER` 앞의 접두사 · `DB_SSL=true`(TLS 필수) · Generate Password로 만든 비밀번호 · 허용된 IP (DAY 52 15 · 45장) |
| `SequelizeConnectionError: self-signed certificate in certificate chain` | 내 컴퓨터의 MySQL에 `DB_SSL=true`로 붙음 — 로컬은 `DB_SSL=false` (DAY 52 15장) |
| 응답이 `{"data":{}}` — 없는 글도 200 | 모델 메서드 앞의 `await`를 빠뜨림 — 결과 대신 Promise를 응답함, 요청 로그가 Executing 줄보다 먼저 찍힘 (장표 54장) |
| POST /users가 처음부터 409 `이미 있는 email입니다` | 앞서 넣은 정이슬이 users에 남아 있음 — SQL Editor에서 `DELETE FROM users WHERE id = 4;` (29 · 54장) |
| 500 `서버에서 오류가 났습니다` — 서버 터미널에 Sequelize 오류의 스택 | 라우트에서 데이터베이스에 닿지 못했거나 생각하지 못한 오류 — 터미널의 오류 이름을 읽음 (25장) |
| 글을 넣었는데 응답에 sections · sources가 없음 | 오늘 모델은 users · posts 둘 — 소제목 · 참고 문서는 DAY 43의 sections · sources 표에 있음 (18장 노트) |
| `Error: listen EADDRINUSE: address already in use :::8080` | DAY 51 서버나 다른 터미널의 서버가 8080을 쓰는 중 — 앞 서버를 Ctrl + C로 끔 (DAY 50) |
| React 화면에 「글 목록을 받지 못했습니다 — Failed to fetch」, Console에 `net::ERR_CONNECTION_REFUSED` | study-blog-api가 꺼져 있음 — 터미널에서 `npm start` (장표 43장) |
| 같은 글에 Console은 `… has been blocked by CORS policy …` | 화면을 3000이 아닌 주소(예: http://localhost:3001 · 5173)에서 엶 — 서버의 cors가 허락한 출처는 http://localhost:3000 (43장) |
| `npm run dev`가 `Error: Port 3000 is already in use`로 멈춤 | 3000을 다른 프로그램(DAY 42의 공부 노트 등)이 쓰는 중 — 끄고 다시 (vite.config.js의 strictPort, 43장) |

## 오늘의 예제 — 수업용으로 지은 것

- 글 셋은 DAY 43 study_blog.sql, 사람 셋(김하늘 · 이바다 · 박별)은 DAY 44 blog_users.sql 그대로입니다. 넣고 고치고 지우는 넷째 글 「Context API — 함께 쓰는 값」 → 「Context API — 전역 상태」(user_id 2)는 DAY 44 queries.sql ③ · ④, DAY 51 · 52와 같은 값입니다.
- 넣어 보는 사람 정이슬(dew@example.com)과 `no-user-post.json`의 「글쓴이가 없는 글」(user_id 9), `no-such` · `users/9` · `post/use-state`(없는 글 · 없는 사람 · 틀린 주소)는 수업용으로 지은 값입니다.
- 응답 메시지(「글을 찾을 수 없습니다」 · 「slug · title · date · summary가 필요합니다」 · 「이미 있는 slug입니다」 · 「없는 사용자입니다」 · 「사용자를 찾을 수 없습니다」 · 「email과 name이 필요합니다」 · 「이미 있는 email입니다」 · 「없는 주소입니다」 · 「서버에서 오류가 났습니다」)와 「데이터베이스에 연결했습니다」는 수업용으로 정한 것입니다. Executing 줄과 Sequelize 오류의 이름 · 글은 Sequelize와 MySQL이 만든 글입니다.
