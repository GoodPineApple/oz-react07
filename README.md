# DAY 50 · Express 기본 개념 및 라우팅

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day50 https://github.com/GoodPineApple/oz-react07.git day50
```

오늘 쓰는 것은 `day50/study-blog-api` 입니다(장표 8장). 앞 수업의 폴더도 함께 들어 있습니다.

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/app.js` | 오늘의 서버 — ① GET / · ② GET /posts(`?q=`로 제목 거르기) · ③ GET /posts/:slug(없으면 404) · ④ POST /posts(201, 빠진 값은 400), 포트 8080 (장표 15 · 19~38 · 45 · 46장) |
| `study-blog-api/data/posts.json` | DAY 43의 posts.json 그대로 — 서버를 켤 때 한 번 읽어 배열로 둠 |
| `study-blog-api/new-post.json` | POST로 보낼 넷째 글(DAY 44 queries.sql ③ · DAY 52 crud.js ③과 같은 글) — `curl … -d "@new-post.json"` (37장) |
| `study-blog-api/http-server.js` | 비교용 — Express 없이 Node.js의 http 모듈만으로 GET /posts에 답하는 서버(13장). app.js와 같은 8080을 쓰므로 둘을 함께 켜지 않음 |
| `study-blog-api/package.json` | `"type": "module"`, scripts `start`(node app.js) · `dev`(node --watch app.js), 의존성 express (16 · 46장) |

## 준비

1. **Node.js** — DAY 27에 설치한 26 LTS(express 5.3.0은 Node.js 18 이상).
2. **패키지 받기(처음 한 번)** — 터미널에서 `cd study-blog-api` → `npm install`. package-lock.json에 적힌 express 5.3.0과 함께 쓰는 패키지 65개를 받습니다.
3. **켜기** — `npm run dev`(저장하면 다시 켜짐) 또는 `npm start`. 터미널에 `http://localhost:8080 에서 요청을 기다립니다`가 찍히면 켜진 것입니다. 끌 때는 그 터미널에서 Ctrl + C.
4. **요청 보내기** — 서버를 켠 터미널은 그대로 두고 새 터미널에서 curl을 칩니다. GET은 브라우저 주소창으로도 됩니다(31장).
   - **Windows의 PowerShell** — Windows PowerShell 5.1에서는 `curl`이 다른 명령(Invoke-WebRequest)의 별칭이라 `curl.exe`로 칩니다(Microsoft 문서 「curl on Windows」). PowerShell 7과 macOS 터미널은 아래 명령 그대로입니다.

## 돌리는 차례

study-blog-api 폴더에서 `npm run dev`로 켠 뒤, 새 터미널에서 차례로 칩니다.

| 명령 | 받는 것 (장표) |
|---|---|
| `curl -i http://localhost:8080/` | 200 OK, `Content-Type: text/html` — 공부 노트 API (21장) |
| `curl -i http://localhost:8080/posts` | 200 OK, `Content-Type: application/json` — 글 셋이 든 배열 (21장) |
| `curl -i http://localhost:8080/posts/use-state` | 200 OK — 글 하나(객체) (28장) |
| `curl -i http://localhost:8080/posts/no-such` | 404 Not Found — `{"message":"글을 찾을 수 없습니다"}` (29장) |
| `curl -i http://localhost:8080/post/use-state` | 404 Not Found — Express의 `Cannot GET /post/use-state` (29장) |
| `curl -i "http://localhost:8080/posts?q=use"` | 200 OK — 제목에 use가 든 글 둘(use-state · use-effect) (30장) |
| `curl -i "http://localhost:8080/posts?q=zzz"` | 200 OK — `[]` (30장) |
| `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "@new-post.json"` | 201 Created — id 4가 붙은 새 글 (37장) |
| `curl -i -X POST http://localhost:8080/posts -H "Content-Type: application/json" -d "{}"` | 400 Bad Request — `{"message":"slug와 title이 필요합니다"}` (37장) |
| `curl -i http://localhost:8080/posts/context-api` | 200 OK — 방금 넣은 글. 서버를 다시 켜면 404 (38장) |
| `curl -i -X DELETE http://localhost:8080/posts/use-state` | 404 Not Found — `Cannot DELETE /posts/use-state`(오늘은 DELETE 라우트가 없음) (43장) |

브라우저로는 `http://localhost:8080/posts`, `http://localhost:8080/posts/custom-hook`, `http://localhost:8080/posts?q=커스텀`을 열어 봅니다(31 · 48장 — Chrome의 「pretty print 적용」을 켜면 들여 써서 보임).

비교용 서버는 `npm run dev`를 끈 뒤 `node http-server.js`로 켭니다 — `curl -i http://localhost:8080/posts`는 200, `curl -i "http://localhost:8080/posts?q=use"`는 req.url이 다른 글자라 404입니다(13장).

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `app.js` | 2 · 5 · 6 | `import express from 'express'` · `const app = express()` · `const PORT = process.env.PORT \|\| 8080` (15장) |
| `app.js` | 9 | 서버를 켤 때 `await readFile('data/posts.json', 'utf8')` → `JSON.parse` — 메모리에 둔 배열 (15 · 38장) |
| `app.js` | 12 | `app.use(express.json())` — JSON 본문을 req.body로(미들웨어는 DAY 51) (35장) |
| `app.js` | 15~17 | ① `res.send('공부 노트 API')` — text/html (21장) |
| `app.js` | 20~24 | ② `req.query`의 q로 `filter` · `includes`, `res.json(found)` (19 · 30장) |
| `app.js` | 27~33 | ③ `'/posts/:slug'` · `req.params.slug` · `return res.status(404).json(…)` (28 · 29장) |
| `app.js` | 36~52 | ④ `app.post` · `req.body` · 400 검사 · `posts.push` · `res.status(201).json(post)` (35 · 37장) |
| `app.js` | 54~57 | `app.listen(PORT, (error) => { if (error) throw error; … })` (15 · 49장) |
| `http-server.js` | 8~17 | `http.createServer` 안에서 `req.method` · `req.url`을 if로 직접 비교, `writeHead` · `JSON.stringify` (13장) |
| `package.json` | 전체 | `"type": "module"` · `"start"` · `"dev": "node --watch app.js"` · `"express": "^5.3.0"` (16장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `Error: listen EADDRINUSE: address already in use :::8080` | 서버를 켜 둔 채 다른 터미널에서 또 켬 — 앞 터미널에서 Ctrl + C로 끄거나 켜 둔 서버를 그대로 씀 (49장) |
| POST가 500 Internal Server Error, 서버 터미널에 `TypeError: Cannot destructure property 'slug' of 'req.body' as it is undefined.` | curl에서 `-H "Content-Type: application/json"`을 빠뜨렸거나 app.js의 `app.use(express.json())` 줄이 없음 — express.json은 JSON이라고 적힌 본문만 읽고, 읽지 않으면 req.body는 undefined (35 · 37 · 49장) |
| POST가 400 Bad Request, 본문에 `SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)` | 보낸 JSON 글자가 틀림(작은따옴표 · 따옴표 없는 키) — DAY 18 21장의 JSON 규칙 (49장 노트) |
| `Cannot GET /post/use-state` | 주소나 메서드가 틀려 맞는 라우트가 없음 — 경로(posts의 s)와 메서드를 봄 (29 · 43장) |
| `{"message":"글을 찾을 수 없습니다"}` | 라우트는 맞고 그 slug의 글이 없음 — slug의 철자, 서버를 다시 켜 넣은 글이 사라졌는지 (29 · 38장) |
| Windows PowerShell에서 curl이 다른 오류를 냄 | Windows PowerShell 5.1의 curl은 Invoke-WebRequest — `curl.exe`로 침 (8 · 49장) |
| 코드를 고쳤는데 응답이 그대로 | `npm start`로 켠 서버는 켤 때의 코드로 응답 — Ctrl + C 뒤 다시 켜거나 `npm run dev`로 켬 (16장) |
| 넣은 글이 사라짐 | 서버를 다시 켜면(npm run dev는 저장할 때마다) posts.json의 글 셋부터 다시 시작 — 저장은 DAY 53의 MySQL 연동에서 (38장) |

## 오늘의 예제 — 수업용으로 지은 것

- 글 셋(use-state · use-effect · custom-hook)은 DAY 43 posts.json 그대로이고, 넷째 글 「Context API — 함께 쓰는 값」(2026-11-14)은 DAY 44 queries.sql ③ · DAY 46 crud.js ② · DAY 52 crud.js ③과 같은 글입니다.
- 주소의 no-such · post/use-state · nope · `?q=zzz`는 없는 글 · 틀린 주소 · 맞는 것이 없는 쿼리를 보이려고 지은 값입니다.
- 응답 message의 글(「글을 찾을 수 없습니다」 · 「slug와 title이 필요합니다」 · 「없는 주소입니다」)과 서버가 켤 때 찍는 글(「http://localhost:8080 에서 요청을 기다립니다」)은 수업용으로 정한 것입니다. 포트 8080은 DAY 31의 Vite(5173) · DAY 40~42의 Next.js(3000)와 겹치지 않게 정했습니다.
