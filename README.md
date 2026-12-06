# DAY 54 · MongoDB 연동 및 실습

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day54 https://github.com/GoodPineApple/oz-react07.git day54
```

오늘 쓰는 것은 `day54/study-blog-mongo` · `day54/study-blog-react` 입니다(장표 7장). 앞 수업의 폴더도 함께 들어 있습니다.

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-mongo/app.js` | 서버 — DAY 53 판에서 `import mongoose`, ⑧ `mongoose.set('debug', true)` · `await mongoose.connect(process.env.MONGODB_URI, { dbName: 'study_blog' })`(연결한 뒤 listen). 사용자 라우터(/users)는 두지 않음 (장표 11 · 44장) |
| `study-blog-mongo/models.js` | 스키마와 모델 User · Post · Comment — DAY 52 mongoose-blog의 models.js에서 글의 id · comments 배열을 빼고, date · summary를 required로, 댓글 모델 Comment(post: ObjectId, ref: 'Post', index)를 더함 (15 · 28장) |
| `study-blog-mongo/routes/posts.js` | 글 라우터 — postFilter(조건 문서) · ① GET /posts(조건 검색 ?tag · ?from · ?to · ?q) · ② GET /posts/:slug · ③ POST /posts · ④ PATCH /posts/:slug · ⑤ DELETE /posts/:slug(댓글도 함께) · ⑥ GET /posts/:slug/comments · ⑦ POST /posts/:slug/comments (19~23 · 29~31 · 34~36 · 45~47장) |
| `study-blog-mongo/seed.js` | `npm run seed` — study_blog의 users · posts · comments를 비우고 사람 셋 · 글 셋 · 댓글 셋을 넣음 (18 · 48장) |
| `study-blog-mongo/data/posts.json` | seed가 넣는 글 셋 — DAY 43 posts.json에서 id를 빼고 tags를 더한 파일 (18장) |
| `study-blog-mongo/validate.js` | `npm run validate` — Atlas 없이 도는 모델 검사와 조건 문서 (16 · 34장) |
| `study-blog-mongo/middlewares/logger.js` | 요청 로그 미들웨어 — DAY 51 그대로 |
| `study-blog-mongo/.env.example` | Atlas 연결 문자열의 자리(MONGODB_URI) — DAY 52 mongoose-blog의 파일 그대로. 복사해 `.env`로 씀 (7장) |
| `study-blog-mongo/new-post.json` | POST로 보낼 넷째 글 context-api — 글쓴이 `author_email` sea@example.com(이바다) (21장) |
| `study-blog-mongo/edit-post.json` | PATCH로 보낼 새 제목 「Context API — 전역 상태」 — DAY 53과 같은 파일 (23장) |
| `study-blog-mongo/no-user-post.json` | users에 없는 nobody@example.com의 글 — 400 (22장) |
| `study-blog-mongo/new-comment.json` | 댓글 쓰기로 보낼 정이슬의 댓글 (30 · 31장) |
| `study-blog-mongo/package.json` | express · cors · mongoose, scripts는 `start` · `dev`(`node --env-file=.env …`) · `seed` · `validate` (7 · 47장) |
| `study-blog-react/` | DAY 53의 study-blog-react와 똑같은 사본 — React 화면(Vite, 포트 3000 · 서버 주소 http://localhost:8080). 오늘은 고치지 않고 study-blog-mongo에 붙임 (38~43장, 파일 설명은 DAY 53 README). 생성기(day54.js)가 DAY 53 폴더와 다르면 경고 |

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS.
2. **Atlas** — DAY 46에 만든 무료 클러스터와 데이터베이스 사용자, 지금 접속하는 곳의 IP가 IP 접근 목록에 있어야 합니다(DAY 46 17장). 강의실처럼 접속하는 곳이 바뀌면 그곳의 IP를 더합니다.
3. **패키지 받기(처음 한 번)** — 터미널에서 `cd study-blog-mongo` → `npm install`. package-lock.json에 적힌 express 5.3.0 · cors 2.8.6 · mongoose 9.13.1과 함께 쓰는 패키지를 받습니다(「added 85 packages」, 「found 0 vulnerabilities」).
4. **.env 만들기(처음 한 번)** — `.env.example`을 `.env`로 복사하고(Windows cmd는 `copy .env.example .env`) `MONGODB_URI=` 뒤에 DAY 46 19장의 연결 문자열을 적습니다 — `<db_username>` · `<db_password>`(꺾쇠까지)를 데이터베이스 사용자의 아이디 · 비밀번호로 바꾸고, 비밀번호의 특수 문자는 % 꼴로(@는 %40). DAY 52 mongoose-blog의 `.env`를 그대로 복사해 와도 됩니다.
5. **처음 데이터(처음 한 번, 처음부터 다시 할 때도)** — `npm run seed`. study_blog의 users · posts · comments에 있던 문서를 **모두 지우고** 사람 셋(김하늘 · 이바다 · 박별) · 글 셋(use-state · use-effect · custom-hook) · 댓글 셋을 넣습니다. DAY 46 · 52에서 넣어 둔 문서(댓글 컬렉션의 postId 문서 등)도 지워집니다. 끝에 `users 3 · posts 3 · comments 3`이 찍힙니다.
6. **켜기** — `npm start`(코드를 고치면서 쓸 때는 `npm run dev`). `데이터베이스에 연결했습니다` → `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것입니다. 그 뒤로 요청마다 Mongoose가 보낸 명령(`Mongoose: posts.find(…)` 같은 줄)과 요청 로그(`GET /posts 200 5ms` 같은 줄)가 찍힙니다.
7. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다. Windows PowerShell 5.1에서는 `curl.exe`로 칩니다(DAY 50과 같음). 본문은 파일로 보내고 `-d "@파일"`처럼 따옴표로 감쌉니다. `?`와 `&`가 든 주소는 따옴표로 감쌉니다.

8. **React 화면 켜기(다섯째 섹션)** — 서버를 켠 채 새 터미널에서 `cd study-blog-react`(DAY 53 폴더) → `npm run dev` → 브라우저로 http://localhost:3000 (장표 41장). 이 폴더의 사본을 처음 쓰면 `npm install`부터. DAY 53의 study-blog-api가 8080을 쓰고 있으면 study-blog-mongo가 켜지지 않으므로 먼저 끕니다.

Atlas 없이 모델만 볼 때는 `npm run validate`(`.env` 없이 돌아감)를 칩니다.

## 돌리는 차례

study-blog-mongo 폴더에서 `npm run seed` → `npm start`로 켠 뒤, 새 터미널에서 차례로 칩니다. ⑦과 ⑧ 사이에는 서버 터미널에서 Ctrl + C로 끄고 `npm start`로 다시 켭니다 — 넣은 글이 Atlas에 남아 있는 것을 봅니다.

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i http://localhost:8080/posts` | 200 OK — 글 셋(use-state · use-effect · custom-hook), 글마다 `"author":{"_id":…,"name":…}`, 소제목 · 참고 문서는 빠짐 (19장) |
| ② `curl -i http://localhost:8080/posts/use-state` | 200 OK — 글 하나 전체와 `"author":{…,"name":"김하늘"}` (20장) |
| ③ `curl -i http://localhost:8080/posts/no-such` | 404 Not Found — `{"error":{"message":"글을 찾을 수 없습니다"}}` (20장) |
| ④ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@new-post.json"` | 201 Created — context-api, `"author"`에 이바다 문서의 _id (21장) |
| ⑤ ④를 한 번 더 | 409 Conflict — `{"error":{"message":"이미 있는 slug입니다"}}` (22장) |
| ⑥ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"error":{"message":"slug · title · date · summary · author_email이 필요합니다"}}` (21장) |
| ⑦ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@no-user-post.json"` | 400 Bad Request — `{"error":{"message":"없는 사용자입니다"}}` (22장) |
| (서버 터미널에서 Ctrl + C → `npm start`) | |
| ⑧ `curl -i http://localhost:8080/posts/context-api` | 200 OK — 다시 켠 서버에서도 넷째 글, `"name":"이바다"` (49장) |
| ⑨ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Content-Type: application/json" -d "@edit-post.json"` | 200 OK — 제목이 「Context API — 전역 상태」, 서버 터미널에 `posts.updateOne(…, { '$set': { title: … } }, …)` (23장) |
| ⑩ `curl -i "http://localhost:8080/posts?tag=Hook"` | 200 OK — use-state · use-effect · custom-hook (context-api는 tags에 Hook이 없음) (35장) |
| ⑪ `curl -i "http://localhost:8080/posts?from=2026-10-02&to=2026-10-31"` | 200 OK — use-effect · custom-hook (35장) |
| ⑫ `curl -i "http://localhost:8080/posts?from=2026-11-01"` | 200 OK — context-api (36장) |
| ⑬ `curl -i "http://localhost:8080/posts?tag=Hook&q=use"` | 200 OK — use-state · use-effect (조건으로 셋 → 제목 filter로 둘) (36장) |
| ⑭ `curl -i http://localhost:8080/posts/use-effect/comments` | 200 OK — 김하늘 · 박별의 댓글, `"post"`에 use-effect 글의 _id (3 · 29장) |
| ⑮ `curl -i -X POST http://localhost:8080/posts/use-effect/comments -H "Content-Type: application/json" -d "@new-comment.json"` | 201 Created — 정이슬의 댓글 (30장) |
| ⑯ `curl -i -X POST http://localhost:8080/posts/use-effect/comments -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"error":{"message":"name과 text가 필요합니다"}}` (30장) |
| ⑰ `curl -i http://localhost:8080/posts/no-such/comments` | 404 Not Found — `{"error":{"message":"글을 찾을 수 없습니다"}}` (30장) |
| ⑱ `curl -i -X POST http://localhost:8080/posts/context-api/comments -H "Content-Type: application/json" -d "@new-comment.json"` | 201 Created — 지울 글에 댓글 하나 (31장) |
| ⑲ `curl -i -X DELETE http://localhost:8080/posts/context-api` | 204 No Content — 본문 없음, 서버 터미널에 `comments.deleteMany` · `posts.deleteOne` (31장) |
| ⑳ `curl -i http://localhost:8080/posts/context-api` | 404 Not Found — 지운 글 (31장) |
| ㉑ `curl -i http://localhost:8080/posts` | 200 OK — 글 셋 (처음과 같음) |
| ㉒ `curl -i http://localhost:8080/post/use-state` | 404 Not Found — `{"error":{"message":"없는 주소입니다"}}` (DAY 51의 ⑥) |

- ④에서 넣은 글과 ⑱의 댓글은 ⑲에서 지우므로 끝까지 하면 posts는 다시 셋입니다. ⑮에서 use-effect 글에 쓴 댓글은 comments에 남습니다 — 처음부터 다시 하려면 `npm run seed`를 칩니다.
- 넣은 문서는 Atlas의 Data Explorer나 Compass에서도 보입니다(DAY 46 20 · 21장) — API와 같은 데이터베이스 study_blog를 봅니다.

### React 화면으로 확인 (다섯째 섹션)

`npm run seed` → `npm start`로 켠 서버에 DAY 53의 React 화면을 붙입니다. 화면 쪽은 DAY 53 41 · 42장과 같고, 서버 터미널에는 Executing(SQL) 줄 대신 Mongoose: 줄이 찍힙니다(장표 42장).

| 화면에서 | 서버 터미널에 찍힐 줄 (장표) |
|---|---|
| 처음 연 화면 — 글 셋 | `Mongoose: posts.find(…)` · `Mongoose: users.find(…)`(populate) → `GET /posts 200`, 이어서 `GET /posts 304`(StrictMode) (42장) |
| 검색 칸에 `use` → 「검색」 — 글 둘 | `GET /posts?q=use 200` — 조건 문서는 `{}`, 제목은 서버의 filter (40장) |
| 글 use-state의 「제목 고치기」 → 「저장」 → 새로고침 | `OPTIONS /posts/use-state 204` → `Mongoose: posts.findOne(…)` · `Mongoose: posts.updateOne(…, { '$set': { title: … } })` → `PATCH /posts/use-state 200`, 새로고침해도 바뀐 제목 (42장) |

- 고친 제목은 같은 화면에서 처음 제목 「useState — 바뀌는 값을 기억하는 훅」으로 되돌리거나 `npm run seed`로 처음 상태를 만듭니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `app.js` | 4 | `import mongoose from 'mongoose'` (44장) |
| `app.js` | 44~52 | ⑧ `mongoose.set('debug', true)` → `await mongoose.connect(process.env.MONGODB_URI, { dbName: 'study_blog' })` → `app.listen` — 연결하지 못하면 listen까지 가지 않음 (11 · 12장) |
| `models.js` | 4~20 | 글쓴이 스키마 · 글 스키마 — `unique` · `required`, 글 안의 sections · sources 배열(담기), `author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }` (15장) |
| `models.js` | 22~32 | 댓글 스키마 — `post: { type: …ObjectId, ref: 'Post', required: true, index: true }`, `mongoose.model` 셋 (15 · 28장) |
| `routes/posts.js` | 7~15 | `postFilter({ tag, from, to })` — 온 값만 조건 문서에(`filter.tags` · `filter.date.$gte` · `filter.date.$lte`) (34장) |
| `routes/posts.js` | 17~26 | ① `Post.find(filter, { sections: 0, sources: 0 }).sort({ date: 1 }).populate('author', 'name')`, `?q=`는 받은 배열을 filter (19 · 36장) |
| `routes/posts.js` | 28~35 | ② `Post.findOne({ slug: req.params.slug }).populate('author', 'name')` — 없으면 null → 404 (20장) |
| `routes/posts.js` | 37~59 | ③ 다섯 칸 검사 → 400, `User.findOne({ email: author_email })` — 없으면 400, `Post.create({ …, author: author._id })` → 201 (21 · 22장) |
| `routes/posts.js` | 60~66 | ③의 catch — `error.code === 11000`(unique 인덱스가 거절한 slug)이면 409, 그 밖에는 `throw error`(오류 처리 미들웨어 — 500) (22장) |
| `routes/posts.js` | 69~80 | ④ `findOne` 뒤 보낸 칸만 바꾸고 `await post.save()` — 바뀐 필드만 `$set` (23장) |
| `routes/posts.js` | 82~91 | ⑤ `Comment.deleteMany({ post: post._id })` → `post.deleteOne()` → 204 (31장) |
| `routes/posts.js` | 93~101 | ⑥ 글을 찾고 `Comment.find({ post: post._id }).sort({ _id: 1 })` (29장) |
| `routes/posts.js` | 103~115 | ⑦ 글을 찾고 name · text 검사 → `Comment.create({ post: post._id, name, text })` → 201 (30장) |
| `seed.js` | 전체 | ① `deleteMany({})` · ② `User.create([…])` · ③ `Post.create([{ ...data[0], author: sky._id }, …])` · ④ `Comment.create([…])` · `countDocuments` (18 · 48장) |
| `validate.js` | 전체 | 컬렉션 이름 · 댓글 문서 · ValidationError · postFilter의 조건 문서 — Atlas 없이 (16 · 34장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `node: .env: not found` — 서버가 켜지지 않음 | `.env`를 만들지 않음 — `.env.example`을 `.env`로 복사해 연결 문자열을 적음 (장표 12장) |
| `Error: querySrv ENOTFOUND _mongodb._tcp.cluster0.example.mongodb.net` 뒤 서버가 꺼짐 | `.env.example`을 복사만 하고 연결 문자열을 바꾸지 않음 — Atlas의 Connect 창에서 복사한 연결 문자열로 (12장 · DAY 46 19장) |
| ``MongooseError: The `uri` parameter to `openUri()` must be a string, got "undefined".`` | `.env`의 이름이 MONGODB_URI가 아님(MONGO_URI 등) — 이름을 맞춤 (12장) |
| `Could not connect to any servers in your MongoDB Atlas cluster. …` | 지금 IP가 Atlas의 IP 접근 목록에 없음 — DAY 46 17장처럼 지금 IP를 더함 (12장 노트) |
| 오류 글에 `bad auth` · `Authentication failed` | 연결 문자열의 아이디 · 비밀번호가 데이터베이스 사용자와 다름, `<db_password>`의 꺾쇠를 남김, 특수 문자를 % 꼴로 바꾸지 않음 (DAY 46 19 · 43장) |
| POST /posts가 처음부터 409 `이미 있는 slug입니다` | 앞서 넣은 context-api가 남아 있음 — DELETE /posts/context-api, 또는 `npm run seed` |
| 같은 slug를 두 번 넣었는데 409가 아니라 201 | slug의 unique 인덱스가 만들어지지 않음 — 서버를 켤 때 같은 slug의 문서가 이미 둘 있었음. `npm run seed`로 비운 뒤 서버를 다시 켬 (22장 노트) |
| 500 `서버에서 오류가 났습니다` — 서버 터미널에 `CastError: Cast to ObjectId failed …` | `findById`에 slug처럼 ObjectId가 아닌 값을 넘김 — slug는 `findOne({ slug })` (51장) |
| `?tags=Hook`을 보냈더니 모든 글이 옴 | 쿼리 이름이 틀림 — postFilter는 `tag` · `from` · `to`만 읽음 (51장) |
| 글 목록에 `"author": null` | 그 글의 author가 가리키는 사람이 users에 없음(DAY 46 · 52에서 넣은 글 등) — `npm run seed`로 처음 상태를 만듦 |
| `Error: listen EADDRINUSE: address already in use :::8080` | DAY 53 서버나 다른 터미널의 서버가 8080을 쓰는 중 — 앞 서버를 Ctrl + C로 끔 (DAY 50) |
| React 화면에 「글 목록을 받지 못했습니다 — Failed to fetch」 | study-blog-mongo가 꺼져 있음(Console `net::ERR_CONNECTION_REFUSED`), 또는 화면을 3000이 아닌 주소에서 엶(Console `… blocked by CORS policy …`) (DAY 53 43장) |

## 오늘의 예제 — 수업용으로 지은 것

- 글 셋은 DAY 43 posts.json의 글(id를 빼고 tags를 더함 — tags 값은 조건 검색에 쓰려고 정한 것), 사람 셋(김하늘 · 이바다 · 박별)은 DAY 44 blog_users.sql, 글쓴이의 짝(use-state · use-effect는 김하늘, custom-hook은 이바다)은 DAY 44와 같습니다. 댓글 셋은 DAY 46 crud.js ⑥ · ⑦의 댓글입니다.
- 넷째 글 「Context API — 함께 쓰는 값」 → 「Context API — 전역 상태」(tags React · 전역 상태)는 DAY 46 · 52 · 53과 같은 글입니다. 정이슬의 댓글, nobody@example.com의 「글쓴이가 없는 글」, `no-such` · `post/use-state`(없는 글 · 틀린 주소)는 수업용으로 지은 값입니다.
- 응답 메시지(「글을 찾을 수 없습니다」 · 「slug · title · date · summary · author_email이 필요합니다」 · 「없는 사용자입니다」 · 「이미 있는 slug입니다」 · 「name과 text가 필요합니다」 · 「없는 주소입니다」 · 「서버에서 오류가 났습니다」)와 「데이터베이스에 연결했습니다」는 수업용으로 정한 것입니다. `Mongoose:` 줄과 ValidationError · CastError의 글은 Mongoose가, querySrv ENOTFOUND의 글은 Node.js가 만든 글입니다.
- `.env.example`의 `cluster0.example.mongodb.net`은 MongoDB 문서(Connection Strings)의 예 주소입니다.
