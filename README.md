# DAY 63 · S3를 활용한 프론트엔드 배포

DAY 62에 만든 codespace를 https://github.com/codespaces 에서 다시 열고, 터미널에서 오늘 코드로 옮깁니다(장표 17장).

```bash
git switch day63
git pull
```

오늘 쓰는 것은 `study-blog-web` · `study-blog-api`입니다.

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-web/` | **새 화면** — Vite + React + React Router, TypeScript. S3에 올릴 dist를 만드는 폴더 — `npm run build`가 먼저 `tsc -b`로 타입을 검사함 (장표 18~24장) |
| `study-blog-web/.env.example` | `VITE_API_URL=http://localhost:8080` — 복사해서 `.env.local`을 만들고 API 서버의 주소로 고침 (19장) |
| `study-blog-web/src/api.ts` | `import.meta.env.VITE_API_URL`을 `API_URL`(`: string`)로 내보냄 (19 · 47장) |
| `study-blog-web/src/types.ts` | `interface Post` — API가 보내는 글에서 화면이 쓰는 칸(slug · title · date · summary · User) (18장) |
| `study-blog-web/src/pages/PostsPage.tsx` | 주소 `/` — `GET /posts`로 글 목록 (20장) |
| `study-blog-web/src/pages/PostPage.tsx` | 주소 `/posts/:slug` — `GET /posts/:slug`로 글 하나 |
| `study-blog-web/src/App.tsx` · `main.tsx` · `components/Layout.tsx` · `pages/NotFoundPage.tsx` · `index.css` | DAY 31 posts-react와 같은 짜임 (47장) |
| `study-blog-web/tsconfig.json` · `tsconfig.app.json` · `tsconfig.node.json` · `vite.config.ts` | DAY 41 todo-react와 같은 TypeScript 설정 |
| `study-blog-api/` | **11판** — DAY 62의 10판에서 아래 두 파일만 바뀜 |
| `study-blog-api/app.ts` | 28~29번 줄 ② CORS — `origin: process.env.CORS_ORIGIN \|\| 'http://localhost:3000'` (40장) |
| `study-blog-api/.env.example` | 끝에 세 줄 — CORS_ORIGIN 설명 두 줄과 `# CORS_ORIGIN=http://{버킷 이름}.s3-website.ap-northeast-2.amazonaws.com` (40 · 41장) |
| `study-blog-api/` 나머지 | DAY 62 10판 그대로(routes · middlewares · db.ts · redis.ts · errors.ts · models.ts · env.ts · tsconfig.json · openapi.json · Postman 컬렉션 · package.json · package-lock.json · SQL · 본문 JSON · 그림) |

`node_modules` · `dist` · `.env` · `.env.local` · `uploads`는 들어 있지 않습니다. codespace에서 `git switch day63`을 치면 `study-blog-web`과 `study-blog-api`(11판)가 들어 있어 따로 내려받지 않습니다(장표 17장).

### study-blog-web을 새로 둔 까닭

- 커리큘럼 「React 빌드 파일 배포」 · 「프론트엔드와 백엔드가 분리된 배포 방식」 — 화면과 API를 서로 다른 주소에 두고, 화면이 API를 불러야 합니다. 앞 날의 React 앱(DAY 27~42) 가운데 study-blog-api를 부르는 앱이 없어(DAY 31 · 38 · 39는 JSONPlaceholder, DAY 33~37은 Firebase · Supabase), DAY 31 posts-react의 짜임으로 study-blog-api의 글을 보여 주는 작은 앱을 만들었습니다. 쓰는 문법은 앞 날에 배운 것뿐입니다 — useState · useEffect · fetch(DAY 29~31), BrowserRouter · Routes · Route · Link · useParams(DAY 31), `import.meta.env.VITE_…`(DAY 33). TypeScript 쪽도 앞 날의 것뿐입니다 — interface · `useState<…>`(DAY 41), 글쓴이를 읽는 `?.`(DAY 52), catch의 `instanceof Error`(DAY 53 study-blog-react).
- DAY 42 study-blog(Next.js)는 글이 `lib/posts.ts`에 있어 API를 부르지 않고, Next.js를 정적 호스팅에 올리려면 `next.config`의 `output: 'export'`로 바꿔야 합니다(Next.js 문서 Static Exports). 오늘은 DAY 27 42장 · DAY 34 48장 · DAY 61 41장에서 본 Vite의 dist를 그대로 씁니다.
- 패키지 범위(package.json)는 DAY 31 posts-react와 같고, TypeScript 쪽(typescript · @types/node · `build`의 `tsc -b` · tsconfig 셋)은 DAY 41 todo-react와 같습니다. 2026년 12월 15일 `npm install`로 react 19.3.1 · react-router 8.5.3 · vite 8.3.8 · typescript 7.0.2를 받았습니다(package-lock.json).

### 11판에서 두 파일을 바꾼 까닭

- **app.ts ②** — 10판은 `cors({ origin: 'http://localhost:3000' })`라 S3 웹 사이트 엔드포인트에서 연 화면은 응답을 읽지 못합니다(장표 38장 — codespace에서 화면을 열었을 때의 같은 오류). 화면 주소는 codespace 이름 · 버킷 이름에 따라 사람마다 다르고 DAY 64에서 도메인 · HTTPS를 붙이면 또 바뀌므로, 주소를 코드에 적지 않고 서버의 `.env`에 `CORS_ORIGIN`으로 둡니다. 없으면 10판처럼 `http://localhost:3000` — `app.ts` 17번 줄의 `process.env.PORT || 8080`과 같은 꼴입니다. 주석까지 두 줄이라 다른 줄 번호는 10판과 같습니다.
- **.env.example** — 서버의 `.env`에 더할 `CORS_ORIGIN` 줄을 S3 배포의 모양으로 주석에 적어 두었습니다. codespace의 `.env`에는 화면의 주소 `CORS_ORIGIN=https://이름-4173.app.github.dev`를 적습니다(장표 41장).
- API의 주소 · 응답은 바뀌지 않아 openapi.json · Postman 컬렉션은 10판 그대로입니다.
- 내 컴퓨터의 `.env`에는 `CORS_ORIGIN`이 없어 10판과 같이 동작합니다. 내 컴퓨터에서 `npm run dev`(http://localhost:5173)로 study-blog-web을 열어 API를 부를 때는 내 `.env`에 `CORS_ORIGIN=http://localhost:5173`을 적습니다.

## 준비 (장표 8장)

1. **GitHub 로그인** — https://github.com/codespaces 에 DAY 62에 만든 codespace가 보이는지 봅니다. 지웠다면 DAY 62 README 「Codespaces에서 하는 차례」의 ①~⑥을 다시 한 뒤(만드는 주소의 끝은 `/tree/day63`) 오늘의 ②부터 합니다.
2. **.env** — codespace의 `study-blog-api/.env`는 DAY 62에 적은 값이 그대로 남아 있습니다. 오늘은 맨 아래에 `CORS_ORIGIN` 한 줄만 더합니다.
3. **브라우저** — codespace를 연 브라우저(GitHub에 로그인한 곳)에서 4173 포트의 화면을 엽니다.
4. **터미널** — 밖에서 확인할 때 내 컴퓨터의 터미널을 씁니다(Mac은 터미널, Windows는 PowerShell).

## Codespaces에서 하는 차례

장표의 명령(17 · 22 · 41 · 48장)이 이 블록을 그대로 씁니다. ①~④는 codespace의 터미널, ⑤는 내 컴퓨터의 터미널입니다. `이름`은 codespace 이름이고, echo가 주소를 찍어 줍니다.

```bash
# ① codespace — 다시 연 뒤 day63 코드 · API · 포트
git switch day63
git pull
cd study-blog-api
pm2 resurrect
gh codespace ports visibility 8080:public -c $CODESPACE_NAME
# ② codespace — 화면 빌드 (echo가 찍은 주소를 .env.local의 VITE_API_URL에)
cd ../study-blog-web
npm install
cp .env.example .env.local
echo https://$CODESPACE_NAME-8080.app.github.dev
code .env.local
npm run build
grep -o 'https://[a-z0-9-]*-8080.app.github.dev' dist/assets/*.js
# ③ codespace — 빌드한 화면 열기 (알림의 「브라우저에서 열기」, 켜 둔 채로 ④)
npm run preview
# ④ codespace — 새 터미널(+)에서 API에 화면의 출처 (echo가 찍은 주소를 CORS_ORIGIN에)
cd study-blog-api
echo https://$CODESPACE_NAME-4173.app.github.dev
code .env
cut -d= -f1 .env
pm2 restart study-blog-api
# ⑤ 내 컴퓨터 — API가 화면의 출처를 허락하는지 (Windows PowerShell은 curl.exe)
curl -i -H "Origin: https://이름-4173.app.github.dev" https://이름-8080.app.github.dev/posts
```

차례마다 볼 것

| 차례 | 이렇게 되면 됨 (장표) |
|---|---|
| ① 다시 열기 | https://github.com/codespaces 에서 codespace 이름을 눌러 엽니다. `git switch day63` → `Switched to a new branch 'day63'` — 고친 파일 때문에 멈추면 `git restore .` 뒤 다시(.env는 그대로 남음). `pm2 resurrect` → `Process … restored`. gh 명령은 성공하면 아무것도 찍지 않고, 안 되면 포트 탭 → 8080 오른쪽 클릭 → 포트 가시성 → Public. 멈췄다 다시 연 codespace는 포트가 Private으로 돌아가 있어 매번 다시 공개함 (17장) |
| ② 빌드 | `code .env.local`로 열어 마지막 줄을 `VITE_API_URL=https://이름-8080.app.github.dev`로 고치고(echo가 찍은 주소 그대로, 끝에 `/` 없이) 저장 → `npm run build` → `dist/index.html` · `dist/assets/index-….js` · `….css` · `dist/favicon.svg`. `grep`이 같은 주소를 찍으면 됨 — 아무것도 나오지 않으면 고치지 않고 빌드한 것 (19 · 21 · 22장) |
| ③ 미리 보기 | `Local: http://localhost:4173/`가 나오고 오른쪽 아래에 「포트 4173에서 실행되는 애플리케이션을 사용할 수 있습니다」 → **브라우저에서 열기**. 4173은 Private 그대로 둠(내가 로그인한 브라우저에서 열림). 화면에는 「글 목록을 받지 못했습니다 (Failed to fetch)」 — API가 아직 이 화면의 출처를 허락하지 않음 (24 · 38장) |
| ④ CORS_ORIGIN | 터미널 오른쪽 위 `+`로 새 터미널(저장소 폴더 `/workspaces/oz-react07`에서 열림). `code .env`로 맨 아래에 `CORS_ORIGIN=https://이름-4173.app.github.dev` 한 줄을 더하고 저장(echo가 찍은 주소 그대로, 끝에 `/` 없이) → `cut -d= -f1 .env`에 `CORS_ORIGIN`이 보이면 `pm2 restart study-blog-api`. ③에서 연 화면을 새로고침하면 글 목록 (40 · 41 · 49장) |
| ⑤ 확인 | `HTTP/2 200`과 `access-control-allow-origin: https://이름-4173.app.github.dev`. `302`가 나오면 8080이 Private — ①의 gh 명령을 다시 (50장) |

- 화면에 글이 나오지 않으면 개발자 도구의 Console부터 봅니다 — `… not equal to the supplied origin`이면 ④, `No 'Access-Control-Allow-Origin' header …`면 요청이 API에 닿지 않은 것입니다. 8080이 Private이거나(다음 줄) API가 꺼져 있습니다(`pm2 list` · `pm2 logs`).
- 8080이 Private이면 `CORS_ORIGIN`이 맞아도 「Failed to fetch」입니다 — API로 가는 요청이 GitHub 로그인 주소로 넘겨집니다(내 컴퓨터에서 `curl -i`를 하면 302). ①의 gh 명령을 다시 칩니다.
- 서버의 `.env`만 고쳤다면 `pm2 restart study-blog-api` 한 줄이면 됩니다(켤 때마다 `.env`를 다시 읽음 — DAY 62 35장).
- 주소창에서 `/posts/use-state`를 바로 열어도 화면이 나옵니다 — `vite preview`가 없는 주소에도 index.html을 돌려주기 때문입니다. S3에서는 오류 문서를 index.html로 두어야 합니다(장표 42장).
- 수업이 끝나면 https://github.com/codespaces 에서 codespace를 멈춥니다(`…` → **Stop codespace**). 지우지 않습니다 — DAY 64 · 65에도 이어 씁니다.

## S3에 배포하는 차례 — 강사 화면

S3에 올리는 일은 콘솔에서 합니다. 내 서비스를 AWS에 올리는 날 이 표와 명령대로 합니다. `공인IP`는 EC2 콘솔의 퍼블릭 IPv4 주소(DAY 62), `버킷이름`은 내 버킷의 이름입니다. ①과 ⑦은 내 컴퓨터, ⑥은 SSH로 접속한 서버에서 칩니다. ②~⑤는 아래 「S3 버킷 만들기와 공개 설정」 표의 콘솔 차례입니다.

```bash
# ① 내 컴퓨터 — 화면 빌드 (study-blog-web 폴더에서, .env.local의 VITE_API_URL은 http://공인IP:8080)
npm install
cp .env.example .env.local
npm run build
grep -o 'http://[a-z0-9.]*:8080' dist/assets/*.js
# ②~⑤ S3 콘솔 — 버킷 만들기 · dist 안의 파일 업로드 · 퍼블릭 액세스 차단 끄기 · 버킷 정책 · 정적 웹 사이트 호스팅
# ⑥ 서버 — 11판 코드 받기와 CORS_ORIGIN (http://버킷이름.s3-website.ap-northeast-2.amazonaws.com)
cd oz-react07/study-blog-api
git switch day63
git pull
nano .env
pm2 restart study-blog-api
# ⑦ 내 컴퓨터 — API가 S3 주소를 허락하는지 (Windows PowerShell은 curl.exe)
curl -i -H "Origin: http://버킷이름.s3-website.ap-northeast-2.amazonaws.com" http://공인IP:8080/
```

- ⑥은 DAY 62에 수업 저장소를 받은 폴더(`git clone -b day62 …`)에서 칩니다. 내 저장소를 받은 폴더면 `git switch` 없이 `git pull`만 합니다.
- ⑦의 응답 헤더에 `Access-Control-Allow-Origin: http://버킷이름.s3-website.ap-northeast-2.amazonaws.com`이 찍히면 브라우저로 웹 사이트 엔드포인트를 열어 봅니다.

### 배포할 때 바꾸는 두 값 (장표 44장)

| 값 | 적는 곳 | 오늘 — Codespaces | S3 · EC2에 배포할 때 |
|---|---|---|---|
| `VITE_API_URL` — 화면이 부를 API의 주소 | `study-blog-web/.env.local` → 다시 빌드 | `https://이름-8080.app.github.dev` | `http://공인IP:8080` |
| `CORS_ORIGIN` — API가 허락할 화면의 주소 | 서버의 `study-blog-api/.env` → `pm2 restart` | `https://이름-4173.app.github.dev` | `http://버킷이름.s3-website.ap-northeast-2.amazonaws.com` |

코드는 바꾸지 않습니다. 두 주소 모두 끝에 `/`를 붙이지 않습니다.

## S3 버킷 만들기와 공개 설정 — 강사 화면 (장표 27~32장)

메뉴 이름은 AWS 문서(한국어 판)의 이름이고, 장표의 화면 그림은 앞선 수업 때의 콘솔이라 지금 화면의 글자 · 자리가 조금 다를 수 있습니다.

| 차례 | 콘솔에서 | 고르는 값 |
|---|---|---|
| ② 버킷 만들기 | S3 → 왼쪽 「범용 버킷」 → 「버킷 만들기」 | AWS 리전 아시아 태평양(서울) · 버킷 이름 `study-blog-web-…`(뒤에 겹치지 않을 소문자 · 숫자) · 객체 소유권 ACL 비활성화(기본값) · 버전 관리 · 암호화는 기본값 · 버킷 네임스페이스를 묻으면 기본값(전역) |
| ③ 업로드 | 버킷 → 「객체」 → 「업로드」 | Finder · 파일 탐색기에서 **dist 폴더를 열고** 안의 `index.html` · `favicon.svg` · `assets` 폴더를 골라 끌어 놓기 → 「업로드」 (dist 폴더째 올리면 키 앞에 `dist/`가 붙어 404) |
| ④ 퍼블릭 액세스 차단 | 버킷 → 「권한」 → 「퍼블릭 액세스 차단(버킷 설정)」 → 「편집」 | 「모든 퍼블릭 액세스 차단」 선택 취소 → 「변경 사항 저장」. 계정 수준 안내가 보이면 S3 왼쪽의 계정 설정에서도 해제 |
| ⑤-1 버킷 정책 | 버킷 → 「권한」 → 「버킷 정책」 → 「편집」 | 아래 「버킷 정책」의 JSON을 붙여 넣고 `버킷이름`을 내 버킷 이름으로 → 「변경 사항 저장」 |
| ⑤-2 정적 웹 사이트 호스팅 | 버킷 → 「속성」 → 맨 아래 「정적 웹 사이트 호스팅」 → 「편집」 | 활성화 · 호스팅 유형 정적 웹 사이트 호스팅 · 인덱스 문서 `index.html` · **오류 문서 `index.html`** → 「변경 사항 저장」 |
| 주소 | 버킷 → 「속성」 → 맨 아래 「버킷 웹 사이트 엔드포인트」 | `http://버킷이름.s3-website.ap-northeast-2.amazonaws.com` — 화면의 주소 · 서버의 `CORS_ORIGIN` 값 |

- 퍼블릭 액세스 차단은 버킷을 만들 때 그 페이지에서 풀어도 됩니다(장표 28장 그림).
- 오류 문서를 `index.html`로 두는 까닭 — `/posts/use-state` 같은 주소에는 버킷에 파일이 없어 S3가 404를 돌려주는데, 오류 문서를 `index.html`로 두면 404와 함께 앱이 열려 React Router가 그 주소의 페이지를 그립니다(장표 42장).
- 웹 사이트 엔드포인트는 HTTP만 됩니다(HTTPS는 DAY 64).

## 버킷 정책

AWS 문서(Setting permissions for website access)의 예와 같고, 버킷 이름 자리만 `버킷이름`으로 적었습니다. 누구나(`"Principal": "*"`) 읽기(`s3:GetObject`)만 합니다 — 올리기 · 지우기(PutObject · DeleteObject)는 넣지 않습니다(장표 30장).

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": [
                "s3:GetObject"
            ],
            "Resource": [
                "arn:aws:s3:::버킷이름/*"
            ]
        }
    ]
}
```

## 화면을 고친 뒤 다시 배포 (장표 43장)

- **codespace** — `study-blog-web`에서 `npm run build`를 다시 치고, 열어 둔 화면을 새로고침합니다(`npm run preview`는 끄지 않아도 새 dist를 읽음).
- **S3** — 강사 화면의 차례
  1. `npm run build` — `tsc -b`가 타입을 검사한 뒤 빌드하고, JS 파일 이름(`index-….js`)이 바뀝니다.
  2. S3 객체 탭에서 옛 `assets`의 파일을 골라 「삭제」(또는 버킷 목록에서 버킷을 고르고 「비우기」 → 버킷 이름 입력).
  3. dist 안의 파일을 다시 업로드 — `index.html`은 같은 키라 새 파일로 바뀝니다(버전 관리는 기본으로 꺼져 있음).
  4. 웹 사이트 엔드포인트를 새로고침해 바뀐 화면을 봅니다.

API 서버의 주소가 바뀌면(새 codespace · EC2 인스턴스를 중지했다가 시작) `.env.local`의 `VITE_API_URL`을 새 주소로 고쳐 다시 빌드합니다. 서버의 `CORS_ORIGIN`은 화면의 주소가 바뀔 때만 고칩니다.

## 자주 하는 실수 (장표 33 · 38 · 51장)

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| 화면에 「글 목록을 받지 못했습니다 (Failed to fetch)」, Console에 `… not equal to the supplied origin` | API의 `.env`에 `CORS_ORIGIN`이 없거나 화면의 주소와 다름(끝에 `/`, 8080 주소를 적음) — ④를 다시, `pm2 restart study-blog-api`까지 |
| 같은 화면, Console에 `No 'Access-Control-Allow-Origin' header …` | 요청이 API에 닿지 않음 — 8080이 Private(①의 gh 명령)이거나 API가 꺼짐(`pm2 list`) |
| Network에 `localhost:8080` 요청이 보임 | `VITE_API_URL=http://localhost:8080`인 채 빌드함 — 브라우저를 연 컴퓨터의 8080에 요청함. API 서버의 주소로 고쳐 다시 빌드 |
| 4173 주소가 404 | `npm run preview`가 꺼짐 — 그 터미널에서 다시 침. 터미널에 찍힌 `Local`의 포트가 4173인지도 봄(다른 포트면 먼저 켠 미리 보기를 Ctrl + C로 끔) |
| `git switch day63`이 `Your local changes to the following files would be overwritten by checkout`으로 멈춤 | DAY 62에 연습으로 고친 파일이 있음 — `git restore .` 뒤 다시(.env · node_modules는 그대로 남음) |
| `pm2: command not found` | Node.js 24로 돌아감 — DAY 62 README ②의 `nvm install 26` · `nvm alias default 26`을 다시 |
| `npm run build`가 `error TS…`를 찍고 멈춤 | 타입 오류 — `tsc -b`가 먼저 검사해 오류가 있으면 dist를 만들지 않음(DAY 41 12 · 20장). 찍힌 파일 · 줄을 고친 뒤 다시 빌드 |
| S3 엔드포인트가 403 Forbidden | 퍼블릭 액세스 차단을 풀지 않았거나(계정 수준 포함) 버킷 정책이 없음 · Resource의 버킷 이름이 다름 — ④ · ⑤-1 |
| S3 엔드포인트가 404 Not Found | dist 폴더째 올려 맨 위에 `index.html`이 없음 · 정적 웹 사이트 호스팅을 켜지 않음 · 주소의 버킷 이름이 틀림(`Code: NoSuchBucket`) |
| 400 Malformed Request | 주소의 리전이 버킷의 리전과 다름 — 서울 버킷은 `s3-website.ap-northeast-2` |
| 버킷 정책 저장 때 `Policy has invalid resource` | Resource의 버킷 이름이 내 버킷과 다름 |
| 버킷 정책이 저장되지 않음 | 퍼블릭 액세스 차단이 켜져 있음 — ④ 먼저 |
| S3의 `/posts/use-state`에서 새로고침하면 404 화면 | 오류 문서를 비워 둠 — ⑤-2에서 오류 문서 `index.html` |
| 버킷 이름을 만들 수 없음 | 이미 누가 쓰는 이름 · 대문자 · 밑줄 — 소문자 · 숫자 · 하이픈으로 다른 이름 |

## S3 요금과 버킷 정리 (2026년 11월 26일 기준, 장표 14장)

- 서울 리전 S3 Standard — 저장 GB당 한 달 USD 0.025, PUT · COPY · POST · LIST 1,000건에 USD 0.0045, GET 1,000건에 USD 0.00035, 인터넷으로 내보낸 데이터는 모든 서비스를 합쳐 한 달 100 GB까지 무료(aws.amazon.com/s3/pricing). 콘솔에서 목록을 보는 요청도 요금에 들어갑니다.
- 오늘 빌드한 dist는 270,287바이트라 저장 요금은 한 달 1센트보다 훨씬 적고, 무료 플랜에서는 청구 없이 크레딧이 줄어듭니다(DAY 61 19장).
- 쓰지 않는 버킷은 비운 뒤 삭제합니다. 지운 버킷 이름은 다른 계정이 다시 만들 수 있습니다(AWS 문서).
- codespace의 무료 시간은 DAY 62 README 「codespace 멈추기와 다시 열기」를 봅니다.

## 오늘의 이름 — 수업용으로 정한 것

- 버킷 이름 `study-blog-web-…`의 앞부분은 장표에서 정한 이름입니다. 뒤에는 남과 겹치지 않을 소문자 · 숫자를 붙입니다(이름은 웹 사이트 주소에 그대로 보이므로 개인 정보는 넣지 않음).
- 화면 폴더 이름 `study-blog-web`, 환경 변수 이름 `VITE_API_URL` · `CORS_ORIGIN`은 수업에서 정한 이름입니다.
