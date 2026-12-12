# DAY 55 · 비밀번호 암호화 및 인증 구현

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day55 https://github.com/GoodPineApple/oz-react07.git day55
```

오늘 쓰는 것은 `day55/study-blog-api` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/auth.sql` | users 테이블에 password_hash 열을 더하는 SQL — TiDB Cloud SQL Editor에서 한 번 실행 (장표 17장) |
| `study-blog-api/routes/auth.js` | 인증 라우터(새 파일) — POST /auth/signup(회원가입 · bcrypt.hash) · POST /auth/login(로그인 · bcrypt.compare · jwt.sign) · GET /auth/me(내 정보) (18 · 20 · 26 · 32 · 39 · 40장) |
| `study-blog-api/middlewares/auth.js` | 인증 미들웨어 requireAuth(새 파일) — Authorization: Bearer 토큰을 jwt.verify로 확인해 req.user에 담음, 없거나 틀리거나 만료되면 401 (31 · 32 · 35 · 41장) |
| `study-blog-api/routes/posts.js` | 글 라우터 — 쓰기 · 고치기 · 지우기에 requireAuth, 글쓴이는 req.user.id, 남의 글은 403 (32~34 · 42 · 43장) |
| `study-blog-api/routes/users.js` | 사용자 라우터 — 응답할 열을 attributes로 골라 password_hash를 뺌, DAY 53의 POST /users는 회원가입으로 옮겨 뺌 (19 · 43장) |
| `study-blog-api/models.js` | User 모델에 password_hash 한 줄을 더함 (17장) |
| `study-blog-api/app.js` | DAY 53 판에 `import authRouter` · `app.use('/auth', authRouter)`를 더함 (44장) |
| `study-blog-api/db.js` · `middlewares/logger.js` | DAY 53 판 그대로 |
| `study-blog-api/.env.example` | DB 접속 정보(DAY 53과 같음)에 JWT_SECRET 자리를 더함 — 복사해 `.env`로 씀 (8 · 25장) |
| `study-blog-api/signup.json` | 회원가입으로 보낼 사람 — 윤구름(cloud@example.com), 시험용 비밀번호 (18장) |
| `study-blog-api/login.json` · `wrong-login.json` | 로그인으로 보낼 email · 비밀번호, 마지막 숫자만 틀린 비밀번호 (20장) |
| `study-blog-api/new-post.json` · `edit-post.json` | DAY 53과 같은 파일 — 글 쓰기 · 고치기 본문 (33 · 34장) |
| `study-blog-api/package.json` | DAY 53의 express · cors · sequelize · mysql2에 bcryptjs · jsonwebtoken이 더해짐 (8 · 41장) |

`node_modules`와 `.env`는 들어 있지 않습니다. DAY 53 판의 `new-user.json` · `no-user-post.json`은 오늘 쓰지 않아 넣지 않았습니다.

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS.
2. **TiDB Cloud** — DAY 53까지 쓴 study_blog(DAY 43 `study_blog.sql` → DAY 44 `blog_users.sql`). SQL Editor에 `study-blog-api/auth.sql`을 붙여 넣고 한 번 실행합니다 — users에 `password_hash VARCHAR(60)` 열이 생기고, 이미 있는 세 사람(김하늘 · 이바다 · 박별)의 칸은 NULL입니다. 두 번 실행하면 같은 이름의 열이 이미 있어 오류가 납니다(MySQL은 Duplicate column name). DAY 53에서 넣은 정이슬(4번)이 남아 있으면 오늘 가입하는 윤구름은 5번이 됩니다 — 장표와 같게 하려면 먼저 `DELETE FROM users WHERE id = 4;`를 실행합니다.
3. **패키지 받기(처음 한 번)** — `cd study-blog-api` → `npm install`(「added 108 packages」). 경고 두 줄과 「2 moderate severity vulnerabilities」는 DAY 52 · 53과 같은 uuid 8.3.2 때문이고, `npm audit fix --force`는 치지 않습니다. DAY 53 폴더에서 이어 만든다면 `npm install bcryptjs jsonwebtoken`으로 두 패키지를 더합니다(「added 14 packages」).
4. **.env 만들기(처음 한 번)** — `.env.example`을 `.env`로 복사하고(Windows cmd는 `copy .env.example .env`) DB 값(DAY 53과 같음)을 적은 뒤, `JWT_SECRET`의 `{secret}` 자리에 길고 짐작하기 어려운 값을 적습니다. 터미널에서 `node -p "require('node:crypto').randomBytes(32).toString('hex')"`를 치면 64자 값이 찍힙니다. 이 값은 git · 채팅 · 화면 공유에 보이지 않게 합니다(`.env`는 `.gitignore`에 있음). 바꾸면 그 전에 발급한 토큰은 모두 401이 됩니다.
5. **켜기** — `npm start`(코드를 고치면서 쓸 때는 `npm run dev`). `Executing (default): SELECT 1+1 AS result` → `데이터베이스에 연결했습니다` → `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것입니다.
6. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다. Windows PowerShell 5.1에서는 `curl.exe`로 칩니다(DAY 50과 같음). 본문은 파일로 보내고 `-d "@파일"`처럼 따옴표로 감쌉니다. 토큰은 로그인 응답의 `"token":"…"` 안의 글자(따옴표 빼고)를 복사해 `-H "Authorization: Bearer 토큰"`의 `토큰` 자리에 붙여 넣습니다.

## 돌리는 차례

study-blog-api 폴더에서 켠 뒤, 새 터미널에서 차례로 칩니다. ⑤에서 받은 토큰을 아래 표의 `토큰` 자리에 넣습니다. ⑭와 ⑮ 사이에는 서버 터미널에서 Ctrl + C로 끄고 `npm start`로 다시 켭니다 — 서버를 다시 켜도 같은 토큰을 쓸 수 있는 것을 봅니다.

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i -X POST http://localhost:8080/auth/signup -H "Content-Type: application/json" -d "@signup.json"` | 201 Created — `{"data":{"id":4,"email":"cloud@example.com","name":"윤구름"}}` (해시는 응답에 없음) (18장) |
| ② ①을 한 번 더 | 409 Conflict — `{"error":{"message":"이미 있는 email입니다"}}` (18장) |
| ③ `curl -i -X POST http://localhost:8080/auth/signup -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"error":{"message":"email · password · name이 필요합니다"}}` |
| ④ SQL Editor에서 `SELECT id, email, name, password_hash FROM users;` | 4번 윤구름의 password_hash에 `$2b$10$`로 시작하는 60자 해시 (47장) |
| ⑤ `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "@login.json"` | 200 OK — `{"data":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.…"}}` (20 · 24 · 26장) |
| ⑥ `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "@wrong-login.json"` | 401 Unauthorized — `{"error":{"message":"이메일 또는 비밀번호가 맞지 않습니다"}}` (20장) |
| ⑦ `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@new-post.json"` | 401 Unauthorized — 헤더 `WWW-Authenticate: Bearer`, `{"error":{"message":"로그인이 필요합니다"}}` (32장) |
| ⑧ `curl -i -X POST http://localhost:8080/posts -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@new-post.json"` | 201 Created — context-api, `"user_id":4`(본문의 2가 아니라 토큰의 사람) (33장) |
| ⑨ `curl -i -X PATCH http://localhost:8080/posts/use-state -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@edit-post.json"` | 403 Forbidden — `{"error":{"message":"내 글만 고칠 수 있습니다"}}`(김하늘의 글) (34장) |
| ⑩ `curl -i -X PATCH http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@edit-post.json"` | 200 OK — 제목이 「Context API — 전역 상태」 (34장) |
| ⑪ `curl -i -X DELETE http://localhost:8080/posts/use-state -H "Authorization: Bearer 토큰"` | 403 Forbidden — `{"error":{"message":"내 글만 지울 수 있습니다"}}` (34장) |
| ⑫ `curl -i http://localhost:8080/auth/me -H "Authorization: Bearer 토큰"` | 200 OK — `{"data":{"id":4,"email":"cloud@example.com","name":"윤구름"}}` (32장) |
| ⑬ `curl -i http://localhost:8080/auth/me` | 401 Unauthorized — `{"error":{"message":"로그인이 필요합니다"}}` (32장) |
| ⑭ `curl -i http://localhost:8080/users` | 200 OK — id · email · name만, password_hash 없음 (19장) |
| (서버 터미널에서 Ctrl + C → `npm start`) | |
| ⑮ ⑫를 한 번 더 | 200 OK — 다시 켠 서버에서도 같은 토큰으로 윤구름 (27장) |
| ⑯ `curl -i -X DELETE http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰"` | 204 No Content — 본문 없음 (34장) |
| ⑰ `curl -i http://localhost:8080/posts/context-api` | 404 Not Found — 지운 글 |
| ⑱ 로그인하고 1시간이 지난 뒤 ⑫를 한 번 더 | 401 Unauthorized — `{"error":{"message":"토큰이 만료되었습니다"}}` → ⑤로 다시 로그인해 새 토큰 (35장) |

- ⑧에서 넣은 글은 ⑯에서 지우므로 끝까지 하면 posts는 다시 셋입니다. ①에서 가입한 윤구름은 users에 남습니다 — 처음부터 다시 하려면 SQL Editor에서 `DELETE FROM users WHERE id = 4;`를 실행합니다(윤구름의 글이 남아 있으면 외래키 때문에 먼저 글을 지움).
- 김하늘 · 이바다 · 박별은 password_hash가 NULL이라 로그인하면 401입니다 — 오늘은 새로 가입한 사람으로 로그인합니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `auth.sql` | 7 | `ALTER TABLE users ADD COLUMN password_hash VARCHAR(60);` — bcrypt 해시는 60자 (17장) |
| `models.js` | 10 | User 모델의 `password_hash: { type: DataTypes.STRING(60) }` (17장) |
| `routes/auth.js` | 13~22 | ① email · password · name이 없으면 400, 비밀번호가 8자보다 짧으면 400 (18장 노트) |
| `routes/auth.js` | 24~34 | ① `await bcrypt.hash(password, 10)` → `User.create({ …, password_hash: hash })` → 201(해시는 빼고 응답) (18장) |
| `routes/auth.js` | 35~41 | ① 겹치는 email — `SequelizeUniqueConstraintError` → 409 (18장) |
| `routes/auth.js` | 52~63 | ② `User.findOne({ where: { email } })` → `await bcrypt.compare(password, user.password_hash)` — 없는 사람 · 비밀번호가 없는 사람 · 틀린 비밀번호 모두 같은 401 (20장) |
| `routes/auth.js` | 64~67 | ② `jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' })` → `{ data: { token } }` (26장) |
| `routes/auth.js` | 70~79 | ③ `router.get('/me', requireAuth, …)` — `findByPk(req.user.id, { attributes: […] })` (32장) |
| `middlewares/auth.js` | 6~10 | `req.get('Authorization')` → `split(' ')` → Bearer가 아니거나 토큰이 없으면 401 (31장) |
| `middlewares/auth.js` | 12~21 | `jwt.verify(token, process.env.JWT_SECRET)` — `TokenExpiredError`면 「토큰이 만료되었습니다」, 그 밖은 「토큰이 올바르지 않습니다」 (31 · 35장) |
| `middlewares/auth.js` | 23~24 | `req.user = { id: payload.id }` → `next()` (31장) |
| `middlewares/auth.js` | 27~31 | 401 응답에 `WWW-Authenticate: Bearer` 헤더를 붙이는 `unauthorized` (32장) |
| `routes/posts.js` | 4 · 32 · 63 · 79 | `import requireAuth` · 쓰기 · 고치기 · 지우기 라우트에 `requireAuth` (32장) |
| `routes/posts.js` | 47 | `user_id: req.user.id` — 글쓴이는 본문이 아니라 토큰의 사람 (33장) |
| `routes/posts.js` | 68~69 · 84~85 | `post.user_id !== req.user.id`면 403 (34장) |
| `routes/posts.js` | 87~88 | `await post.destroy()` → 204 (34장) |
| `routes/users.js` | 10 · 19 | `attributes: ['id', 'email', 'name']` — password_hash를 SELECT하지 않음 (19장) |
| `app.js` | 8 · 33 | `import authRouter` · `app.use('/auth', authRouter)` (44장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| 로그인이 500 `서버에서 오류가 났습니다` — 서버 터미널에 `Error: secretOrPrivateKey must have a value` | `.env`에 JWT_SECRET이 없음 — `.env.example`의 `JWT_SECRET={secret}` 줄을 복사해 값을 채움 (장표 48장) |
| 토큰을 실었는데 401 `로그인이 필요합니다` | `Authorization: 토큰`처럼 Bearer를 빠뜨림 — `Authorization: Bearer 토큰`(Bearer · 공백 하나 · 토큰) (48장) |
| 401 `토큰이 올바르지 않습니다` | 토큰을 복사할 때 따옴표나 일부가 빠지거나 붙음, 또는 JWT_SECRET을 바꾼 뒤 예전 토큰을 씀 — 다시 로그인해 새 토큰 (25장) |
| 401 `토큰이 만료되었습니다` | 로그인하고 1시간이 지남 — 다시 로그인 (35장) |
| 403 `내 글만 고칠 수 있습니다` | 다른 사람(김하늘 · 이바다)의 글 — 내가 쓴 글의 slug로 (34장) |
| 김하늘(sky@example.com)로 로그인하면 401 | DAY 44의 세 사람은 password_hash가 NULL — 새로 가입한 사람으로 로그인 (17 · 20장) |
| 가입이 처음부터 409 `이미 있는 email입니다` | 앞서 가입한 윤구름이 남아 있음 — SQL Editor에서 `DELETE FROM users WHERE id = 4;` |
| auth.sql을 실행하니 오류(MySQL은 `Duplicate column name 'password_hash'`) | auth.sql을 두 번 실행함 — 열은 이미 있으므로 그대로 둠 (17장 노트) |
| 사용자 응답에 password_hash가 보임 | 새로 만든 주소에서 attributes 없이 User를 읽음 — 응답할 열만 고름 (19 · 48장) |

## 오늘의 예제 — 수업용으로 지은 것

- 사람 셋(김하늘 · 이바다 · 박별)과 글 셋은 DAY 43 · 44 그대로, 넷째 글 context-api와 고칠 제목은 DAY 53과 같은 값입니다.
- 가입하는 윤구름(cloud@example.com)과 시험용 비밀번호 `blue-cloud-2026`(틀린 비밀번호 `blue-cloud-2025`)은 수업용으로 지은 값입니다 — 실제로 쓰는 비밀번호를 넣지 않습니다.
- 응답 메시지(「email · password · name이 필요합니다」 · 「비밀번호는 8자 이상이어야 합니다」 · 「이메일 또는 비밀번호가 맞지 않습니다」 · 「email과 password가 필요합니다」 · 「로그인이 필요합니다」 · 「토큰이 만료되었습니다」 · 「토큰이 올바르지 않습니다」 · 「내 글만 고칠 수 있습니다」 · 「내 글만 지울 수 있습니다」)와 비밀번호 길이 규칙(8자)은 수업용으로 정한 것입니다. `secretOrPrivateKey must have a value` · `jwt expired` · `invalid signature`는 jsonwebtoken이 만든 글, Executing 줄은 Sequelize가 만든 글입니다.
- 토큰은 로그인할 때마다, 해시는 가입할 때마다 값이 달라집니다 — 장표의 토큰 · 해시와 글자가 같지 않아도 모양(세 부분 · `$2b$10$` · 60자)이 같으면 됩니다.
