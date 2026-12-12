# DAY 56 · 파일 업로드 및 Express 활용

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day56 https://github.com/GoodPineApple/oz-react07.git day56
```

오늘 쓰는 것은 `day56/study-blog-api` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/cover.sql` | posts 테이블에 cover_url 열을 더하는 SQL — TiDB Cloud SQL Editor에서 한 번 실행 (장표 19장) |
| `study-blog-api/middlewares/upload.js` | 파일 받기 미들웨어(새 파일) — multer.diskStorage(저장 폴더 uploads · 저장 이름 UUID + 확장자), fileFilter(확장자 검사 — 400), limits.fileSize(1MB — 413) (16 · 18 · 31 · 32 · 39장) |
| `study-blog-api/routes/posts.js` | 글 라우터 — 내 글 확인 findMyPost와 ⑥ 대표 그림 올리기 POST /posts/:slug/cover(requireAuth → findMyPost → upload.single('cover') → cover_url 저장)를 더함 (20 · 21 · 33 · 40장) |
| `study-blog-api/app.js` | ⑤에 `app.use('/uploads', express.static('uploads'))`, ⑦ 오류 처리에 multer 오류 → 413 · 400을 더함 (24 · 31 · 41장) |
| `study-blog-api/models.js` | Post 모델에 cover_url 한 줄을 더함 (19장) |
| `study-blog-api/package.json` | DAY 55의 패키지에 multer가 더해짐 (16 · 42장) |
| `study-blog-api/.gitignore` | uploads를 더함 — 올린 파일은 git에 올리지 않음 (8장) |
| `study-blog-api/cover.png` · `cover.jpg` | 올려 볼 그림 — 공부 노트 글의 대표 그림(1200 × 630, 27,669바이트)과 같은 그림의 JPEG(48,283바이트) |
| `study-blog-api/big.png` | 1MB를 넘는 그림(1,441,103바이트) — 413을 보는 데 씀 (31장) |
| `study-blog-api/fake.png` | 글자 파일의 이름만 .png로 바꾼 것(92바이트) — 확장자 · MIME 검사의 한계를 보는 데 씀 (35장) |
| `study-blog-api/auth.sql` · `routes/auth.js` · `routes/users.js` · `middlewares/auth.js` · `middlewares/logger.js` · `db.js` · `.env.example` | DAY 55 판 그대로 |
| `study-blog-api/signup.json` · `login.json` · `new-post.json` | DAY 55와 같은 파일 — 가입 · 로그인 · 글 쓰기 본문 (new-post.json은 오늘 「그림이 아닌 파일」로도 보냄 — 32장) |
| `study-blog-api/wrong-login.json` · `edit-post.json` | DAY 55와 같은 파일 — 오늘은 쓰지 않음 |

`node_modules` · `.env` · `uploads`는 들어 있지 않습니다 — uploads 폴더는 서버를 켜면 multer가 만듭니다.

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS.
2. **TiDB Cloud** — DAY 55까지 쓴 study_blog(DAY 43 `study_blog.sql` → DAY 44 `blog_users.sql` → DAY 55 `auth.sql`). SQL Editor에 `study-blog-api/cover.sql`을 붙여 넣고 한 번 실행합니다 — posts에 `cover_url VARCHAR(200)` 열이 생기고, 이미 있는 글 셋의 칸은 NULL입니다. 두 번 실행하면 같은 이름의 열이 이미 있어 오류가 납니다(MySQL은 `Duplicate column name 'cover_url'`).
3. **패키지 받기(처음 한 번)** — `cd study-blog-api` → `npm install`(「added 116 packages」). 경고 두 줄과 「2 moderate severity vulnerabilities」는 DAY 52 · 53 · 55와 같은 uuid 8.3.2 때문이고, `npm audit fix --force`는 치지 않습니다. DAY 55 폴더에서 이어 만든다면 `npm install multer`로 더합니다(「added 8 packages」).
4. **.env** — DAY 55에서 만든 `.env`를 그대로 씁니다(DB 값과 JWT_SECRET — 새로 더할 값 없음). 새로 받은 폴더라면 `.env.example`을 `.env`로 복사하고(Windows cmd는 `copy .env.example .env`) DAY 55와 같은 값을 적습니다.
5. **켜기** — `npm start`(코드를 고치면서 쓸 때는 `npm run dev`). `데이터베이스에 연결했습니다` → `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것이고, 폴더에 빈 uploads 폴더가 생깁니다.
6. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다. Windows PowerShell 5.1에서는 `curl.exe`로 칩니다(DAY 50과 같음). 파일은 `-F "cover=@cover.png"`처럼 `@` 뒤에 파일 이름을 적고, 토큰은 로그인 응답의 `"token":"…"` 안의 글자(따옴표 빼고)를 `-H "Authorization: Bearer 토큰"`의 `토큰` 자리에 붙여 넣습니다.

## 돌리는 차례

study-blog-api 폴더에서 켠 뒤, 새 터미널에서 차례로 칩니다. ①에서 받은 토큰을 아래 표의 `토큰` 자리에 넣습니다. 윤구름(cloud@example.com)은 DAY 55에서 가입했습니다 — 없으면 먼저 `curl -i -X POST http://localhost:8080/auth/signup -H "Content-Type: application/json" -d "@signup.json"`로 가입합니다. `…/cover`는 `http://localhost:8080/posts/context-api/cover`, 응답의 UUID 이름은 올릴 때마다 다릅니다.

| 명령 | 받는 것 (장표) |
|---|---|
| ① `curl -i -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d "@login.json"` | 200 OK — `{"data":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.…"}}` |
| ② `curl -i -X POST http://localhost:8080/posts -H "Authorization: Bearer 토큰" -H "Content-Type: application/json" -d "@new-post.json"` | 201 Created — 윤구름의 글 context-api(DAY 55 끝에서 지웠으므로 다시 씀) |
| ③ `curl -i -X POST http://localhost:8080/posts/context-api/cover -F "cover=@cover.png"` | 401 Unauthorized — `로그인이 필요합니다` (21장) |
| ④ `curl -i -X POST http://localhost:8080/posts/use-state/cover -H "Authorization: Bearer 토큰" -F "cover=@cover.png"` | 403 Forbidden — `내 글에만 그림을 올릴 수 있습니다`(김하늘의 글) (21장) |
| ⑤ `curl -i -X POST http://localhost:8080/posts/no-such/cover -H "Authorization: Bearer 토큰" -F "cover=@cover.png"` | 404 Not Found — `글을 찾을 수 없습니다` → `ls uploads`(Windows는 `dir uploads`)로 보면 아직 파일이 없음 (21장) |
| ⑥ `curl -i -X POST …/cover -H "Authorization: Bearer 토큰" -F "cover=@cover.png"` | 200 OK — 바뀐 글, `"cover_url":"/uploads/(UUID).png"` (20장) |
| ⑦ 브라우저 주소창에 `http://localhost:8080` + ⑥의 cover_url | 올린 그림이 보임 (25장) — curl이면 `curl -sS -D - -o got.png http://localhost:8080/uploads/(UUID).png`로 `Content-Type: image/png` · `Content-Length: 27669` (24장) |
| ⑧ `curl -i -X POST …/cover -H "Authorization: Bearer 토큰" -F "cover=@big.png"` | (`HTTP/1.1 100 Continue` 뒤에) 413 Payload Too Large — `File too large`, uploads에 big.png는 남지 않음 (31장) |
| ⑨ `curl -i -X POST …/cover -H "Authorization: Bearer 토큰" -F "cover=@new-post.json"` | 400 Bad Request — `png · jpg 그림만 올릴 수 있습니다` (32장) |
| ⑩ `curl -i -X POST …/cover -H "Authorization: Bearer 토큰" -F "image=@cover.png"` | 400 Bad Request — `Unexpected file field` (33장) |
| ⑪ `curl -i -X POST …/cover -H "Authorization: Bearer 토큰"` | 400 Bad Request — `cover 필드에 그림 파일이 필요합니다` (33장) |
| ⑫ `curl -i -X POST …/cover -H "Authorization: Bearer 토큰" -F "cover=@fake.png"` | 200 OK — 저장됨. 그 주소를 받으면 `Content-Type: image/png` · `Content-Length: 92`, 브라우저에서는 깨진 그림 표시 (35장) |
| ⑬ `curl -i -X POST …/cover -H "Authorization: Bearer 토큰" -F "cover=@cover.jpg"` | 200 OK — 저장 이름이 `.jpg`, 받으면 `Content-Type: image/jpeg` (26장) |
| ⑭ `curl -i http://localhost:8080/uploads/nope.png` | 404 Not Found — `없는 주소입니다` (27장) |
| ⑮ `curl -i --path-as-is http://localhost:8080/uploads/../app.js` | 404 Not Found — `없는 주소입니다`(uploads 밖의 파일은 받을 수 없음) (27장) |
| ⑯ `curl -i http://localhost:8080/posts/context-api` | 200 OK — `cover_url`이 마지막에 올린 그림의 주소 (25 · 44장) |
| ⑰ SQL Editor에서 `SELECT id, slug, title, cover_url, user_id FROM posts;` | 4번 context-api의 cover_url에 `/uploads/(UUID)` (45장) |

- 서버를 Ctrl + C로 끄고 다시 켜도 그림 파일(uploads)과 주소(cover_url)는 그대로입니다(44장 마지막 줄).
- 그림을 다시 올려도 이전 파일은 uploads에 남습니다 — 오늘 코드는 이전 파일을 지우지 않습니다(45장). 처음부터 다시 하려면 서버를 끈 뒤 uploads 폴더를 지우고, SQL Editor에서 `UPDATE posts SET cover_url = NULL WHERE id = 4;`(또는 글을 지움)를 실행합니다.
- context-api를 지우려면 `curl -i -X DELETE http://localhost:8080/posts/context-api -H "Authorization: Bearer 토큰"`(204) — 그림 파일은 uploads에 남습니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `cover.sql` | 7 | `ALTER TABLE posts ADD COLUMN cover_url VARCHAR(200);` — 테이블에는 주소만 (19장) |
| `models.js` | 20 | Post 모델의 `cover_url: { type: DataTypes.STRING(200) }` (19장) |
| `middlewares/upload.js` | 7~13 | ① `multer.diskStorage` — `destination: 'uploads'`(없으면 만듦), `filename`은 `crypto.randomUUID() + ext`(확장자는 `path.extname(…).toLowerCase()`) (16 · 18장) |
| `middlewares/upload.js` | 16~26 | ② `IMAGE_EXTS`에 없으면 `new Error`에 `error.status = 400`을 붙여 `cb(error)`, 있으면 `cb(null, true)` (32장) |
| `middlewares/upload.js` | 29~33 | ③ `multer({ storage, fileFilter, limits: { fileSize: 1024 * 1024 } })` (31장) |
| `routes/posts.js` | 5 | `import upload from '../middlewares/upload.js'` |
| `routes/posts.js` | 93~105 | 내 글 확인 `findMyPost` — 없는 글 404, 남의 글 403, 맞으면 `req.post = post` → `next()` (21장) |
| `routes/posts.js` | 108~123 | ⑥ `router.post('/:slug/cover', requireAuth, findMyPost, upload.single('cover'), async …)` — 파일이 없으면 400, `req.post.cover_url = \`/uploads/${req.file.filename}\`` → `save()` → 200 (20 · 33장) |
| `app.js` | 35 | `app.use('/uploads', express.static('uploads'))` (24장) |
| `app.js` | 45~48 | ⑦에서 `err.name === 'MulterError'`이면 `LIMIT_FILE_SIZE`는 413, 그 밖은 400 (31장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| 400 `Unexpected file field` | 필드 이름이 서버와 다름(`-F "image=@…"`) 또는 cover 필드에 파일을 둘 보냄 — `upload.single('cover')`와 같은 이름으로 하나만 (장표 33 · 47장) |
| 400 `cover 필드에 그림 파일이 필요합니다` | `-F "cover=cover.png"`처럼 `@`를 빠뜨려 글자 필드로 보냄, 또는 파일 없이 보냄 — `-F "cover=@cover.png"` (12 · 47장) |
| 400 `png · jpg 그림만 올릴 수 있습니다` | 확장자가 .png · .jpg · .jpeg가 아님 (32장) |
| 413 `File too large` | 1MB(1,048,576바이트)를 넘는 파일 — 그림을 줄여서 올림 (31장) |
| 500 `서버에서 오류가 났습니다` — 서버 터미널에 `MulterError: …` | app.js ⑦에 multer 오류를 413 · 400으로 바꾸는 줄이 없음 (31장) |
| 401인데 uploads에 파일이 남음 | ⑥에서 `upload.single`을 `requireAuth` 앞에 둠 — 토큰 → 내 글 → 파일 차례로 (21 · 47장) |
| 브라우저에서 그림 대신 내려받기가 됨 | 저장 이름에 확장자가 없음(`dest`만 줌) — `Content-Type: application/octet-stream` (26장) |
| 그림 주소가 404 `없는 주소입니다` | 주소 오타, 또는 서버를 다른 폴더에서 `node`로 켜서 uploads가 다른 곳에 생김 — 프로젝트 폴더에서 `npm start` (16 · 27장) |

## 오늘의 예제 — 수업용으로 지은 것

- 사람 셋(김하늘 · 이바다 · 박별)과 글 셋은 DAY 43 · 44 그대로, 윤구름과 넷째 글 context-api는 DAY 55와 같은 값입니다.
- cover.png · cover.jpg · big.png · fake.png는 수업용으로 만든 파일입니다 — cover.png는 글 제목을 적은 1200 × 630 그림, cover.jpg는 같은 그림을 JPEG로 바꾼 것, big.png는 무작위 점으로 채운 800 × 600 그림, fake.png는 글자 「이 파일은 그림이 아닙니다 — 글자 파일의 이름만 .png로 바꿨습니다」입니다.
- 응답 메시지(「내 글에만 그림을 올릴 수 있습니다」 · 「png · jpg 그림만 올릴 수 있습니다」 · 「cover 필드에 그림 파일이 필요합니다」), 크기 제한(1MB), 허용 확장자(png · jpg · jpeg), 필드 이름 cover, 열 이름 cover_url은 수업용으로 정한 것입니다. `File too large` · `Unexpected file field`는 multer가 만든 글, `Payload Too Large`는 Node.js가 찍는 413의 이름입니다.
- 저장 이름(UUID)은 올릴 때마다 달라집니다 — 장표의 이름과 글자가 같지 않아도 모양(36자 + 확장자)이 같으면 됩니다.
