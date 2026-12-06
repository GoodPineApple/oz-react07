# DAY 49 · Node.js 비동기 처리

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day49 https://github.com/GoodPineApple/oz-react07.git day49
```

오늘 쓰는 것은 `day49/async-basics` · `day49/blog-crawler` 입니다(장표 7장). 앞 수업의 폴더도 함께 들어 있습니다.

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `async-basics/package.json` | `"type": "module"`(import와 맨 바깥 await) · 파일마다 npm scripts. 설치할 패키지는 없습니다(장표 7장) |
| `async-basics/data/posts.json` | DAY 43의 posts.json 그대로 — 글 셋 |
| `async-basics/data/posts/` | 글마다 파일 하나(use-state.json · use-effect.json · custom-hook.json) — `split.js`가 만든 파일(장표 24장) |
| `async-basics/data/broken.json` | 마지막 쉼표를 둔 깨진 JSON — SyntaxError를 보려고 둔 파일(장표 31장) |
| `sync.js` · `callback.js` | readFileSync와 readFile(콜백) — 다음 줄이 기다리는지(장표 9 · 10장) |
| `nested.js` · `steps.js` | 읽고 → 쓰고 → 다시 읽기를 콜백으로(콜백 지옥)와 async · await로(장표 11 · 14장) |
| `promise.js` · `await.js` | node:fs/promises의 readFile — then · catch와 맨 바깥 await · try · catch(장표 12 · 13장) |
| `event-loop.js` · `flow.js` · `block.js` | 이벤트 루프 — 동기 코드 · 마이크로태스크 · 타이머 순서, 파일을 기다리는 동안 다른 코드, 이벤트 루프를 막는 동기 코드(장표 19~21장) |
| `split.js` · `read-many.js` | mkdir · writeFile로 글마다 파일 쓰기, 차례로 읽기와 Promise.all로 함께 읽기(장표 24 · 25장) |
| `enoent.js` · `no-catch.js` · `errors.js` · `settled.js` | try · catch로 받는 ENOENT, catch가 없을 때, err.code · err.name으로 실패 나누기, Promise.all과 allSettled(장표 29~32장) |
| `debug.js` | debugger 줄에서 멈춰 값 보기 — Chrome 개발자 도구(`npm run debug`)와 node inspect(`npm run debug-cli`)(장표 33 · 34장) |
| `blog-crawler/package.json` | `"type": "module"` · scripts(static · dynamic) · dependencies(cheerio · puppeteer) — 폴더에서 `npm install`을 한 번 칩니다(장표 7 · 41장) |
| `blog-crawler/parse.js` | cheerio로 HTML에서 글마다 제목 · 링크 · 요약 · 블로거 · 날짜 뽑기 — 정적 · 동적 크롤링이 함께 씀(장표 39 · 40장) |
| `blog-crawler/static.js` | 정적 크롤링 — fetch로 서버가 보낸 HTML을 받아 글 고르기(장표 41장) |
| `blog-crawler/save.js` | mkdir · writeFile과 `JSON.stringify(data, null, 2)`로 JSON 파일 저장(장표 42장) |
| `blog-crawler/dynamic.js` | 동적 크롤링 — puppeteer로 화면 없는 크롬을 띄워 스크롤 세 번(장표 43 · 44장) |
| `blog-crawler/data/blog-static.sample.json` | 2026-12-05에 저장한 blog-static.json의 앞 두 글 — 블로거 이름 · 블로그 아이디는 「(가림)」, 요약은 앞부분만(장표 42장) |

## 준비

1. **Node.js** — DAY 27에 설치한 Node.js 26 LTS. 오늘 쓰는 `node:fs` · `node:fs/promises`는 Node.js에 들어 있는 모듈이라 `npm install` 없이 돌립니다.
2. **async-basics 폴더에서 돌리기** — 코드 안의 경로 `'data/posts.json'`은 node를 실행한 폴더를 기준으로 찾습니다. 터미널에서 `cd async-basics` 뒤에 `node 파일.js`나 `npm run 이름`으로 돌립니다. `npm run`은 package.json이 있는 폴더(폴더 맨 위)에서 실행합니다.
3. **디버깅(장표 33장)** — Chrome. `npm run debug`로 띄운 뒤 Chrome 주소창에 `chrome://inspect`를 엽니다.
4. **blog-crawler(장표 41장)** — `cd blog-crawler` 뒤 `npm install`. cheerio · puppeteer를 받고, puppeteer는 설치하면서 크롬(Chrome for Testing 158)을 홈 폴더의 `.cache/puppeteer`에 따로 내려받습니다 — macOS(Apple 실리콘)에서 약 590MB. npm 11.20.0은 `npm warn install-scripts … puppeteer@26.0.0 (postinstall: node install.mjs)`를 찍지만 설치 스크립트는 실행되어 크롬을 받습니다. 돌리면 네이버 검색 결과 페이지에 요청하므로, 먼저 장표 38장(robots.txt · 이용약관 · 요청 간격 · 공식 API)을 봅니다.

## 돌리는 차례

| npm run | 명령 | 찍히는 것 |
|---|---|---|
| `sync` | `node sync.js` | 1. 읽기 시작 → 2. 다 읽음 — 글 3편 → 3. 다음 줄 |
| `callback` | `node callback.js` | 1. 읽기 시작 → 2. 다음 줄 → 3. 다 읽음 — 글 3편 (다음 줄이 먼저) |
| `nested` | `node nested.js` | data/titles.json을 쓰고 다시 읽은 제목 셋 |
| `promise` | `node promise.js` | `Promise { <pending> }` → 다 읽음 — 글 3편 |
| `await` | `node await.js` | 다 읽음 — 글 3편 · 날짜와 제목 셋 |
| `steps` | `node steps.js` | nested.js와 같은 출력 |
| `event-loop` | `node event-loop.js` | 1 · 2(동기 코드) → 3(마이크로태스크 — then) → 4(타이머 — setTimeout 0ms) |
| `flow` | `node flow.js` | 1. 시작 → 2. 읽기 시작 → 3. 기다리는 동안 다른 일 → 4. 다 읽음 → 5. 글 3편을 받음 |
| `block` | `node block.js` | 반복 끝 → 타이머 — 1001ms 안팎 뒤에 실행(100ms로 예약) |
| `split` | `node split.js` | data/posts/에 파일 셋을 쓰고 이름을 찍음(다시 돌려도 같은 내용으로 덮어씀) |
| `read-many` | `node read-many.js` | 읽을 파일 셋 · 차례로 읽은 제목과 걸린 시간 · 함께 읽은 제목과 걸린 시간(시간은 돌릴 때마다 · 컴퓨터마다 다름 — 작은 파일이라 둘 다 1ms 아래) |
| `enoent` | `node enoent.js` | code : ENOENT · message · syscall · path |
| `errors` | `node errors.js` | posts.json — 글 3편 · post.json — 파일이 없음 (ENOENT) · broken.json — JSON이 아님 (SyntaxError) |
| `settled` | `node settled.js` | Promise.all : ENOENT … · 성공 · 실패 · 성공 |
| `no-catch` | `node no-catch.js` | 오류를 찍고 멈춤(종료 코드 1 — 다음 줄은 찍히지 않음) |
| `debug` | `node --inspect-wait debug.js` | 디버거가 붙을 때까지 기다림 → chrome://inspect에서 debug.js의 inspect → 6번 줄 debugger에서 멈춤 |
| `debug-cli` | `node inspect debug.js` | 터미널 디버거 — `c` 다음 debugger까지 · `exec 식` 값 보기 · `.exit` 끝내기 |

npm run으로 돌리면 결과 앞에 `> 이름`과 `> node 파일.js` 두 줄이 더 찍힙니다. nested.js · steps.js를 돌리면 `data/titles.json`이 생깁니다.

`blog-crawler` 폴더(`npm install` 뒤) — 글 수와 시간은 2026-12-05에 돌린 값입니다(검색 결과 · 네트워크에 따라 다름).

| npm run | 명령 | 찍히는 것 |
|---|---|---|
| `static` | `node static.js` | 글 30개 → data/blog-static.json · 정적 크롤링: 245.317ms |
| `dynamic` | `node dynamic.js` | 처음 — 글 30개 → 스크롤 1 · 2 · 3 — 글 60 · 90 · 120개 → 글 120개 → data/blog-dynamic.json · 동적 크롤링: 6.124s(1초 쉬기 세 번 포함) |

static.js · dynamic.js를 돌리면 `data/blog-static.json` · `data/blog-dynamic.json`이 생깁니다(블로거 이름 · 블로그 아이디가 그대로 들어 있으니 수업 밖으로 나누지 않습니다).

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `callback.js` | 5~12 | `readFile(경로, 'utf8', (err, text) => { … })` — 첫째 인자 err, 실패면 return (9 · 10장) |
| `nested.js` | 4 · 11 · 16 | readFile → writeFile → readFile — 콜백 안의 콜백(11장) |
| `promise.js` | 4~14 | `readFile`이 반환한 Promise — then · catch (12장) |
| `await.js` | 4~11 | 맨 바깥 `await readFile` · try · catch (13장) |
| `steps.js` | 5 · 8 · 9 | nested.js의 세 단계를 await 세 줄로(14장) |
| `event-loop.js` | 2~5 | 줄 순서 1 · 4 · 3 · 2, 찍히는 순서 1 → 2 → 3 → 4 (19장) |
| `flow.js` | 4~15 | async 함수 loadPosts 안의 await — 함수 밖의 3이 먼저(20장) |
| `block.js` | 7~9 | 1초 동안 Call Stack을 차지하는 while(21장) |
| `split.js` | 5 · 8~13 | `mkdir('data/posts', { recursive: true })` · `Promise.all` + `writeFile` (24장) |
| `read-many.js` | 10~15 · 18~23 | for 문 안의 await(차례로)와 `Promise.all`(함께), `console.time` · `console.timeEnd` (25장) |
| `enoent.js` | 4~10 | catch로 받은 err의 code · message · syscall · path (29장) |
| `no-catch.js` | 4 | try · catch 없는 await — 실패하면 멈춤(30장) |
| `errors.js` | 4~7 · 15~21 | loadJSON의 두 실패 자리, `err.code === 'ENOENT'` · `err.name === 'SyntaxError'` · `throw err` (31장) |
| `settled.js` | 9~13 · 15~24 | `Promise.all`의 catch와 `Promise.allSettled`의 status · value · reason (32장) |
| `debug.js` | 6 | `debugger;` — 디버거가 붙어 있으면 여기서 멈춤(33 · 34장) |
| `blog-crawler/parse.js` | 5 · 8 · 10~17 | `cheerio.load(html)`, `[data-template-id="ugcItem"]`마다 `find` · `first` · `text()` · `closest('a').attr('href')` (39 · 40장) |
| `blog-crawler/static.js` | 8~10 · 12~13 | `fetch(url)` · `res.ok` · `res.text()`, parsePosts → saveJson (41장) |
| `blog-crawler/save.js` | 6~7 | `mkdir(dirname(file), { recursive: true })` · `writeFile(file, JSON.stringify(data, null, 2))` (42장) |
| `blog-crawler/dynamic.js` | 10 · 13 · 15 | `puppeteer.launch()` · `page.$$eval`로 글 수 세기 · `page.goto(url, { waitUntil: 'networkidle2' })` (43장) |
| `blog-crawler/dynamic.js` | 18~25 · 27 · 33 | 스크롤 → `waitForFunction`(글 수가 늘 때까지) → `sleep(1000)`, `page.content()`, finally의 `browser.close()` (44장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `읽기 실패 : ENOENT`(폴더 밖에서 node로 돌림) | 경로 `'data/posts.json'`을 node를 실행한 폴더에서 찾음 — `cd async-basics` 뒤에 돌리거나 `npm run` (장표 55장) |
| `Promise { <pending> }`이 찍히거나 JSON.parse에서 `"[object Promise]" is not valid JSON` | readFile(node:fs/promises) 앞에 await를 빠뜨림 — text에 다 읽은 글자 대신 Promise가 담김 (장표 12 · 13 · 55장) |
| `읽기 실패 : undefined` | catch가 err.code를 찍는데 그 오류에 code가 없음(JSON.parse의 SyntaxError 등) — err.name · err.message를 찍어 봄 (장표 31장) |
| 「다 읽음」이 제목보다 먼저 찍힘 | forEach에 async 함수를 넘김 — forEach는 기다리지 않음. 차례로는 for 문, 함께는 Promise.all (장표 25 · 55장) |
| `[MODULE_TYPELESS_PACKAGE_JSON] Warning` · 「Reparsing as ES module because module syntax was detected.」 | package.json에 `"type": "module"`이 빠짐 — Node.js가 import를 보고 ES 모듈로 다시 읽어 돌리기는 하지만 경고가 찍힘. `"type": "module"`을 적으면 사라짐 (장표 7 · 13장) |
| `npm run debug` 뒤 「Debugger listening on …」 두 줄만 찍히고 멈춰 있음 | `--inspect-wait`는 디버거가 붙을 때까지 기다림 — Chrome에서 chrome://inspect → debug.js의 inspect (장표 33장) |
| `Waiting for the debugger to disconnect...`에서 끝나지 않음 | 개발자 도구가 아직 붙어 있음 — 개발자 도구 창을 닫으면 끝남 (장표 33장) |
| `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'cheerio' imported from …/parse.js` | blog-crawler에서 `npm install`을 하지 않음 — 그 폴더에서 `npm install` (장표 41장) |
| `Could not find Chrome (ver. 158.0.8127.91)`으로 멈춤 | puppeteer가 쓸 크롬이 없음(설치 스크립트가 돌지 않았거나 캐시 경로가 다름) — `npx puppeteer browsers install chrome` (장표 41장) |
| `npm warn install-scripts 1 package has install scripts not yet covered by allowScripts` | npm 11.20.0의 알림 — 설치 스크립트는 실행되어 크롬을 받음. 위의 크롬 오류가 날 때만 따로 받음 (장표 41장) |
| `글 0개 → data/blog-static.json` | 받은 HTML에 parse.js의 선택자에 맞는 요소가 없음 — 네이버가 검색 결과의 HTML · class 이름을 바꾸면 생김. 개발자 도구에서 글 하나의 HTML을 다시 보고 선택자를 고침 (장표 39 · 40장) |
| `크롤링 실패 : 응답 …` | 서버가 ok가 아닌 응답을 보냄 — 요청 머리(User-Agent)를 꾸미거나 곧바로 다시 보내지 않고 멈춤 (장표 38장) |

## 오늘의 예제 — 수업용으로 지은 것

- 글 셋(useState · useEffect · 커스텀 훅)은 DAY 43의 posts.json 그대로이고, `data/posts/`의 파일 셋은 split.js가 그 글을 하나씩 나눠 쓴 것입니다.
- `data/broken.json`(넷째 글 「Context API — 함께 쓰는 값」의 마지막 값 뒤에 쉼표)은 JSON.parse의 SyntaxError를 보려고 만든 파일입니다 — DAY 18 21장의 「마지막 쉼표」와 같은 실수입니다.
- `data/post.json`(s가 빠진 이름)과 `data/posts/use-memo.json`은 일부러 없는 파일 이름입니다(enoent.js · errors.js · no-catch.js · settled.js).
- `data/titles.json`은 nested.js · steps.js가 쓰는 제목 목록입니다(수업 전 폴더에는 없음).
- blog-crawler의 주소는 네이버 블로그 탭의 검색 결과(`query=dd`)입니다. 실제로 저장한 결과(글 30개 · 120개)는 블로거 이름 · 블로그 아이디가 들어 있어 이 폴더에 넣지 않았고, `data/blog-static.sample.json`은 그 앞 두 글의 블로거 이름 · 블로그 아이디를 「(가림)」으로, 요약을 앞부분만 남긴 예시입니다.
- search.naver.com의 robots.txt는 모든 크롤러 · 모든 경로에 `Disallow: /`입니다(2026-12-05). 수업 코드는 크롤링의 구조를 배우려고 몇 번만 돌리고, 서비스에서 검색 결과가 필요하면 네이버 검색 API(블로그)를 씁니다(장표 38장).
