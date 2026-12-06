# DAY 48 · Node.js 개요 및 환경 설정

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day48 https://github.com/GoodPineApple/oz-react07.git day48
```

오늘 쓰는 것은 `day48/node-basics` 입니다(장표 7장). 앞 수업의 폴더도 함께 들어 있습니다.

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `node-basics/` | 오늘의 프로젝트 — npm init -y로 만들고 `"type": "module"` · scripts를 적은 뒤 dayjs(dependencies) · nodemon(devDependencies)을 받은 폴더 |
| `node-basics/index.js` | `npm start` — data/posts.json을 읽어 글 세 편의 제목을 찍고 out/summary.txt를 씀 (장표 31 · 32장) |
| `node-basics/format.js` | 글 한 편을 「번호. 제목 (날짜)」 한 줄로 만드는 formatPost를 export — 날짜는 dayjs (17장) |
| `node-basics/hello.js` | `npm run hello` — 브라우저와 Node.js의 전역 객체 차이 (16장) |
| `node-basics/paths.js` | `npm run paths` — path.join · basename · extname · dirname · win32 (34장) |
| `node-basics/system.js` | `npm run system` — os.type · platform · arch · cpus · totalmem · EOL (35장) |
| `node-basics/data/posts.json` | DAY 43 posts.json 그대로 |

## 준비

1. **Node.js** — DAY 27에 nvm으로 설치한 Node.js 26을 씁니다. `node -v`가 v26으로 시작하면 됩니다.
2. **처음 한 번** — node-basics 폴더에서 `npm install`. package-lock.json에 적힌 판(dayjs 1.11.23 · nodemon 3.1.14와 nodemon이 쓰는 패키지)을 받아 node_modules를 만듭니다.

## 돌리는 차례

| 명령 | 실행하는 것 | 하는 일 |
|---|---|---|
| `npm start` | `node index.js` | 「data/posts.json에서 글 3편을 읽었습니다」 → 글마다 번호 · 제목 · 날짜 한 줄 → 「out/summary.txt에 요약을 썼습니다」 |
| `npm run dev` | `nodemon index.js` | index.js를 실행하고 기다리다가, .js · .mjs · .cjs · .json 파일을 저장하면 다시 실행. `rs` + Enter로 다시 실행, Ctrl + C로 끔 |
| `npm run hello` | `node hello.js` | `undefined undefined`(window · document) · `object object`(globalThis · process) · 판과 운영체제 |
| `npm run paths` | `node paths.js` | `data/posts.json` · `posts.json` · `.json` · `data` · Windows 방식 `data\posts.json` |
| `npm run system` | `node system.js` | 운영체제 · CPU 코어 수 · 전체 메모리(GB) · 줄바꿈 문자 — 값은 컴퓨터마다 다름 |

npm run이 앞에 찍는 두 줄(「> basics@1.0.0 start」 「> node index.js」) 뒤에 위의 결과가 이어집니다. npm 명령은 package.json이 있는 폴더(node-basics)를 기준으로 실행됩니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `index.js` | 2~4 | 가져오는 곳 셋 — `'node:fs'` · `'node:path'`(내장 모듈), `'./format.js'`(내 파일) (17 · 18장) |
| `index.js` | 7~10 | `path.join('data', 'posts.json')` → `fs.readFileSync(경로, 'utf8')` → `JSON.parse` (31장) |
| `index.js` | 13 | `posts.forEach`로 글마다 formatPost의 한 줄 (31장) |
| `index.js` | 16~20 | `map`으로 제목 · 요약 줄 → `fs.mkdirSync('out', { recursive: true })` → `fs.writeFileSync` (32장) |
| `format.js` | 2 · 4~7 | `import dayjs from 'dayjs'`(설치한 패키지) · `export function formatPost` (17 · 25장) |
| `hello.js` | 전체 | `typeof window` · `typeof document` · `typeof globalThis` · `process.version` · `process.platform` (16장) |
| `paths.js` | 전체 | `path.join` · `basename` · `extname` · `dirname` · `path.win32.join` (34장) |
| `system.js` | 전체 | `os.type()` · `os.platform()` · `os.arch()` · `os.cpus().length` · `os.totalmem()` · `os.EOL` (35장) |
| `package.json` | 전체 | `"type": "module"` · scripts 다섯 · dependencies · devDependencies (22 · 23 · 25장) |
| `package-lock.json` | 1~6 · 106~111 | 받은 dayjs의 판 · 주소(resolved) · 검사값(integrity) (26장) |
| `.gitignore` | 1 | `node_modules` — git에 올리지 않음 (26장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `SyntaxError: Cannot use import statement outside a module` | package.json이 npm init이 넣은 `"type": "commonjs"` 그대로 — `"module"`로 (장표 19 · 41장) |
| `Error: ENOENT: no such file or directory, open 'data/posts.json'` | node-basics 바깥 폴더에서 `node node-basics/index.js`처럼 실행 — package.json이 있는 폴더에서 치거나 `npm start` (41장) |
| ``Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dayjs' imported from …`` | 받은 폴더에서 `npm install`을 하지 않음 (7 · 41장) |
| `sh: nodemon: command not found` | 같은 까닭 — nodemon은 devDependencies라 `npm install`로 받음 (41장) |
| `Error [ERR_MODULE_NOT_FOUND]: Cannot find module …` 와 `Did you mean to import "./format.js"?` | import 경로에서 .js를 뺌 — `'./format.js'`처럼 .js까지 (17장) |
| `ReferenceError: require is not defined in ES module scope, you can use import instead` | `"type": "module"`인 파일에서 require를 씀 — import로 (19장) |
| `<Buffer 5b 0a 20 20 …>`이 찍힘 | `readFileSync`에 `'utf8'`을 빼서 글자가 아니라 바이트가 옴 (31장) |
| `npm install` 뒤 「2 moderate severity vulnerabilities」 | nodemon 3.1.14가 쓰는 minimatch의 보안 권고 — 설치와 실행은 정상. `npm audit fix --force`는 nodemon을 3.1.11로 내린다고 알림 (25장) |
| `npm warn install-scripts … fsevents@2.3.3` (macOS) | fsevents가 package.json의 allowScripts(설치 스크립트를 허락한 패키지 목록)에 아직 없다는 알림 — npm 11.20.0은 막지 않고 실행한 뒤 알림만 남김, fsevents에는 미리 만든 파일이 들어 있어 nodemon은 그대로 동작 (7 · 26장) |

## 오늘의 예제 — 수업용으로 지은 것

- data/posts.json의 글 세 편은 DAY 43 posts.json 그대로입니다(DAY 42 공부 노트의 글).
- 요약 파일 out/summary.txt의 모양(「번호. 제목 (날짜)」 줄 아래에 세 칸 들여 쓴 요약, 글 사이에 빈 줄)은 수업을 위해 정한 것입니다.
- package.json의 name이 basics인 것은 npm init -y가 폴더 이름 node-basics에서 앞의 node-를 떼고 적었기 때문입니다(장표 22장). 배포하지 않을 프로젝트라 그대로 둡니다.
