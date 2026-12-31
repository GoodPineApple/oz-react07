# DAY 65 · 통합 배포 및 AI 배포 체크리스트 점검

DAY 62에 만든 codespace를 https://github.com/codespaces 에서 다시 열고, 터미널에서 오늘 코드로 옮깁니다(장표 18장).

```bash
git switch day65
git pull
```

오늘 쓰는 것은 `배포점검표.md` · `nginx` · `study-blog-api` · `study-blog-web`입니다.

## 파일

| 파일 | 쓰는 곳 |
|---|---|
| `배포점검표.md` | 오늘 채우는 배포 점검표 — 절 ①~⑪, 줄마다 볼 것 · 어디서 · 명령 · 기대 결과 · 실제 결과 · 확인 칸 (장표 58 · 59장) |
| `README.md` | 이 문서 — codespace 다시 열기 · 통합 점검 차례 · 오류가 보일 때 · 더 알아 둘 도구 · 요금 · 정리 순서 |

코드는 DAY 64 그대로입니다 — `study-blog-api/`(12판) · `study-blog-web/`(둘 다 TypeScript) · `nginx/study-blog-api`. 이 브랜치에 세 폴더가 함께 있어, codespace에서 `git switch day65`를 해도 앱이 그대로 돕니다.

## 준비 (장표 8장)

1. **codespace** — DAY 62에 만들어 DAY 64까지 쓴 codespace를 https://github.com/codespaces 에서 다시 엽니다. 지웠다면 DAY 62 24장처럼 다시 만들되 주소의 끝을 `/tree/day65`로 하고, Node.js 26 · `.env` · PM2 · Nginx · `.env.local` · 빌드까지 DAY 62~64의 차례를 다시 합니다.
2. **.env · .env.local** — DAY 62~64에 적은 값이 그대로 남아 있습니다. 오늘은 고치지 않고 이름만 확인합니다.
3. **포트** — 멈췄다 다시 연 codespace는 포트가 모두 Private입니다. 80만 다시 공개합니다.
4. **배포점검표.md** — codespace의 탐색기에서 엽니다. 맨 위 「표에 쓰는 이름」의 `화면주소` · `API주소`가 내 codespace의 어느 주소인지 확인합니다. 표로 보려면 Markdown 미리 보기(⇧⌘V — Windows는 Ctrl+Shift+V)를 씁니다.
5. **강사 화면** — ④(보안 그룹 · 주소 · 인증서)와 ⑪(비용과 정리)은 AWS 계정과 도메인이 있어야 하므로 강사 화면으로 봅니다.

## codespace 다시 열기 (장표 18장)

```bash
# codespace의 터미널 — 오늘 코드로 옮기고 API를 켬
git switch day65
git pull
cd study-blog-api
pm2 resurrect
# Nginx를 켜고 80 포트만 공개
sudo service nginx start
gh codespace ports visibility 80:public 8080:private -c $CODESPACE_NAME
# 화면을 띄움 — 알림의 「브라우저에서 열기」
cd ../study-blog-web
npm run preview
```

- `git switch day65`가 고친 파일 때문에 멈추면 `git restore .` 뒤 다시 칩니다. `.env` · `.env.local` · `node_modules` · `dist`는 git이 다루지 않는 파일이라 브랜치를 바꿔도 남습니다.
- `pm2 resurrect`는 DAY 64에 `pm2 save`로 적어 둔 목록을 다시 켭니다. 켜 둔 채였다면 `pm2 list`에 이미 online입니다.
- gh 명령은 성공하면 아무것도 찍지 않습니다. 80이 포트 탭에 없으면 「포트 추가」 → 80 → Enter로 더한 뒤 다시 치고, 명령이 안 되면 80 오른쪽 클릭 → 포트 가시성 → Public입니다(DAY 64 52장).
- `npm run preview`는 켜 둔 채로 두고, 점검 명령은 새 터미널(＋)에서 칩니다. 새 터미널은 저장소 폴더(`/workspaces/oz-react07`)에서 열립니다.

## 통합 점검 차례 (장표 17장)

배포점검표.md의 명령을 점검 순서대로 모았습니다. 주석의 번호가 점검표의 줄 번호이고, 기대 결과는 점검표의 「기대 결과」 칸에 있습니다. `이름` 자리에는 `echo $CODESPACE_NAME`이 찍는 값을 넣습니다. 내 컴퓨터는 Mac 터미널 · Windows PowerShell(curl은 `curl.exe`)입니다.

```bash
# ① 브라우저 — 화면주소를 열고 개발자 도구의 Console · Network를 봄 (1-1~1-3)
# ② codespace의 새 터미널 — 빌드한 API 주소와 화면이 부르는 JS (2-1~2-3)
cd study-blog-web
grep -o 'https://[a-z0-9-]*-80.app.github.dev' dist/assets/*.js
grep -o 'https://[a-z0-9-]*-8080.app.github.dev' dist/assets/*.js
ls dist/assets
curl -s http://localhost:4173/ | grep -o 'index-[A-Za-z0-9_-]*\.js'
# ③ 포트 탭 — 표시 여부 (3-1), 내 컴퓨터 — 비공개인 8080은 302가 기대 결과 (3-2)
curl -i https://이름-8080.app.github.dev/
# ⑤ codespace — Nginx (5-1 · 5-2)
sudo nginx -t
sudo service nginx status
# ⑥ codespace — Node와 PM2 (6-1~6-3)
pm2 list
curl http://localhost:8080/
pm2 save
# ⑦ codespace — 환경 변수의 이름 (7-1 · 7-2 · 7-3)
cd ../study-blog-api
cut -d= -f1 .env
node --env-file=.env -p "process.env.NODE_ENV"
cut -d= -f1 ../study-blog-web/.env.local
# ⑧ 내 컴퓨터 — CORS와 API (8-1 · 8-2)
curl -i -H "Origin: https://이름-4173.app.github.dev" https://이름-80.app.github.dev/
curl -i https://이름-80.app.github.dev/posts
# ⑨ codespace — 로그 (9-1~9-4), pm2 logs는 Ctrl + C로 나옴
pm2 logs study-blog-api --lines 20
pm2 logs study-blog-api --err --lines 20
sudo tail /var/log/nginx/access.log
sudo tail /var/log/nginx/error.log
# ⑩ 내 컴퓨터 — 8-2를 60초 안에 한 번 더 (10-1 — x-cache: MISS 뒤 HIT)
curl -i https://이름-80.app.github.dev/posts
```

- `pm2 logs`는 마지막 줄들을 찍은 뒤 새 줄을 기다립니다. Ctrl + C로 나와도 앱은 그대로 돕니다(DAY 62 35장).
- `cat .env`는 비밀번호까지 화면에 나오므로 `cut -d= -f1 .env`로 이름만 봅니다(DAY 62 30장). 점검표의 「실제 결과」 칸에도 비밀값은 적지 않습니다.
- codespace의 로그에는 Nginx의 접근 로그 맨 앞이 127.0.0.1, API의 요청 로그 맨 앞이 사용자 IP로 찍힙니다 — GitHub의 포트 전달이 codespace 안에서 Nginx로 연결하고, 사용자의 IP는 `X-Forwarded-For` 헤더로 옵니다(DAY 64 60장). EC2에서는 두 로그의 맨 앞이 같은 사용자 IP입니다.
- Windows의 내 컴퓨터에서는 `curl` 대신 `curl.exe`를 칩니다. 나머지 명령은 codespace(Ubuntu)에서 치므로 그대로입니다.

## AWS에 배포한 서비스의 점검 — 강사 화면 (장표 21 · 22장)

점검표의 ④와, codespace와 명령이 달라지는 줄입니다. 내 서비스를 AWS에 올리는 날 이 차례로 확인합니다. `api.도메인`은 등록한 도메인의 API 주소, `화면주소`는 S3 웹 사이트 엔드포인트입니다.

```bash
# ④ 내 컴퓨터 — 8080이 닫혔는지 (4-2, 시간 초과가 기대 결과) · http → https (4-4)
curl --connect-timeout 5 http://api.도메인:8080/
curl -I http://api.도메인
# ⑤ EC2 — Nginx 실행 (5-2, codespace의 service 대신)
sudo systemctl status nginx
# ② 내 컴퓨터의 study-blog-web 폴더 — S3에 올린 화면 (2-1 · 2-3)
grep -o 'https://api[a-z0-9.]*' dist/assets/*.js
curl -s 화면주소/ | grep -o 'index-[A-Za-z0-9_-]*\.js'
```

- 4-1은 EC2 콘솔의 인스턴스 → 보안 탭에서 인바운드 규칙(22 내 IP · 80 · 443 · 8080 없음)을 봅니다. 4-3은 Route 53 → 호스팅 영역 → 레코드에서 `api`의 A 레코드 값이 탄력적 IP인지 봅니다. 4-5 · 4-6은 Chrome으로 `https://api.도메인`을 열고 주소창 왼쪽 아이콘 → 「이 연결은 안전합니다」 → 「인증서가 유효함」을 눌러 발급 대상과 유효성 기간을 봅니다.
- 도메인이 없으면 `http://탄력적IP`로 같은 점검을 하고 4-3~4-6은 건너뜁니다.

## 코드가 읽는 환경 변수와 대조 (장표 24장)

코드가 실제로 읽는 이름이 서버 `.env`에 모두 있는지 맞춰 봅니다.

```bash
# study-blog-api 폴더 — 코드가 읽는 이름
grep -o "process\.env\.[A-Z_]*\|env('[A-Z_]*')" app.ts db.ts redis.ts routes/*.ts middlewares/*.ts
# study-blog-api 폴더 — .env에 있는 이름 (값은 나오지 않음)
cut -d= -f1 .env
# study-blog-web의 바로 위 폴더 — 화면이 읽는 이름
grep -rn 'import.meta.env' study-blog-web/src
```

- 코드가 읽는 이름은 PORT · NODE_ENV · CORS_ORIGIN(app.ts), DB_HOST · DB_PORT · DB_USER · DB_PASSWORD · DB_NAME · DB_SSL(db.ts), REDIS_URL(redis.ts), JWT_SECRET(routes/auth.ts · middlewares/auth.ts)입니다. app.ts의 셋은 `process.env.이름`으로 바로 읽어 없어도 서버가 켜지고(PORT는 8080, 요청 로그는 dev 형식, CORS는 `http://localhost:3000`만 허락), 나머지 여덟은 env.ts의 `env('이름')`으로 읽어 `.env`에 없으면 「.env에서 REDIS_URL 값을 찾지 못함」처럼 이름을 알려 주는 오류로 서버가 요청을 받지 못합니다(DAY 53 13장 · DAY 62 44장).
- 서버 `.env`에 없어도 되는 이름은 PORT 하나입니다 — app.ts 17번 줄 `const PORT = Number(process.env.PORT || 8080);`.
- 화면은 `src/api.ts` 한 곳에서 `VITE_API_URL` 하나만 읽습니다. `.env.local`에는 그 줄만 있으면 되고 비밀값을 두지 않습니다(값이 빌드한 JS에 글자로 들어감 — DAY 63 22장).

## 오류가 보일 때 (장표 27~29장)

화면은 대부분 「글 목록을 받지 못했습니다 (…)」입니다. 괄호 안의 글과 개발자 도구의 Console · Network로 나눕니다.

| 보이는 것 | 까닭 | 먼저 볼 곳 · 고치기 |
|---|---|---|
| Console `… that is not equal to the supplied origin …` | 서버가 허락한 출처와 화면의 출처가 다름 | 서버 `.env`의 `CORS_ORIGIN`을 화면주소 그대로(끝에 `/` 없이) → `pm2 restart study-blog-api` (점검표 7-1 · 8-1) |
| Console `… No 'Access-Control-Allow-Origin' header is present …` | study-blog-api까지 가지 못한 응답 — 이 헤더는 study-blog-api가 붙이므로 GitHub이 보낸 `302` · `401`과 Nginx가 직접 보낸 `502` · `413`에는 없음 | 내 컴퓨터에서 `curl -i API주소/posts`의 상태 코드 (8-2) — `302` · `401` · `502`면 이 표의 그 줄 |
| codespace 주소가 `302`(`location: https://github.dev/pf-signin…`) | codespace의 80 포트가 Private | `gh codespace ports visibility 80:public -c $CODESPACE_NAME` 또는 포트 탭 → 포트 가시성 → Public (3-1) |
| codespace 주소가 `401` | 그 포트에서 기다리는 프로그램이 없거나 codespace가 멈춤 | 80이면 `sudo service nginx start`, 8080이면 `pm2 list` · `pm2 resurrect` (5-2 · 6-1). codespace가 멈췄으면 https://github.com/codespaces 에서 다시 열고 「codespace 다시 열기」 차례를 다시 |
| codespace 주소가 `404` | 포트 탭의 목록에 그 포트가 없음 | 포트 탭 → 「포트 추가」 → 번호를 적고 Enter → 3-1의 gh 명령 |
| Console `Mixed Content: …` | https 화면이 `http://` API를 부름 | `VITE_API_URL`을 https 주소로 다시 빌드 (2-1) |
| Console `net::ERR_CONNECTION_REFUSED` | 그 주소 · 포트에서 기다리는 프로그램이 없음 | Nginx(codespace는 `sudo service nginx status`, EC2는 `sudo systemctl status nginx`) · PM2(`pm2 list`) (5-2 · 6-1) |
| Console `net::ERR_CONNECTION_TIMED_OUT` (한참 뒤) | 요청이 서버에 닿지 않음 (EC2) | 보안 그룹 규칙 · 탄력적 IP · A 레코드 — 8080을 닫았는데 화면이 옛 `:8080` 주소로 빌드됨 (4-1 · 4-3 · 2-2) |
| 괄호 안 `Unexpected token '<'` | API 대신 HTML을 받음 | Network의 요청 주소 — `undefined/posts`면 `.env.local` 없이 빌드함, 화면주소로 갔으면 `VITE_API_URL`에 화면 주소를 적음 (1-2 · 2-1) |
| `502 Bad Gateway` (HTML) | Nginx 뒤의 Node에 닿지 못함 | `sudo tail /var/log/nginx/error.log` → `pm2 list` → `pm2 logs study-blog-api --err` → 고친 뒤 `pm2 restart study-blog-api` (9-4 · 6-1 · 9-2) |
| `413` (HTML) / `413` `본문이 너무 큽니다` · `파일이 너무 큽니다` | Nginx의 `client_max_body_size 2m` / express.json 10kb · multer 1MB | 보낸 곳이 Nginx(HTML)인지 Node(`{ error }`)인지 먼저 봄 (5-1) |
| `401` `토큰이 만료되었습니다` · `토큰이 올바르지 않습니다` · `로그인 세션이 없습니다. 다시 로그인하세요` | 1시간이 지난 토큰 · 다른 JWT_SECRET으로 만든 토큰 · Redis에 세션이 없음 | 다시 로그인, 서버 `.env`의 JWT_SECRET · REDIS_URL (7-1) |
| 로그인이 모두 `429` · 로그 맨 앞이 모두 127.0.0.1 | trust proxy가 없는 판 | study-blog-api 12판(day64 · day65 브랜치)으로 옮겨 `pm2 restart` (9-1) |

## 더 알아 둘 배포 · 운영 도구 (장표 41~53장)

우리 구성에 넣지 않은 도구입니다. 직접 만들어 보지는 않고, 무엇인지 · 왜 쓰는지 · 언제 필요해지는지만 봅니다.

| 도구 | 하는 일 | 지금 우리 구성에서 그 일을 하는 것 | 필요해지는 때 | 장 |
|---|---|---|---|---|
| Docker | 앱 코드 · Node.js · 패키지 · 실행 명령을 이미지로 묶어 컨테이너로 실행 | nvm · `npm install` · PM2 (Cloud Run은 코드로 이미지를 만듦) | 같은 서버를 여러 대 만들 때 | 43 |
| Kubernetes | 컨테이너를 여러 서버에 나눠 실행하고 정한 개수만큼 켜져 있게 관리 | 서버 한 대의 PM2 (Cloud Run은 Google이 관리) | 컨테이너가 많아질 때 | 44 |
| CI/CD — GitHub Actions | push할 때마다 검사 · 빌드 · 배포를 자동으로 실행 | 서버에 접속해 `git pull` · `npm install` · `pm2 restart` | 배포가 잦아질 때 | 45 |
| CloudWatch | 지표와 로그를 모으고, 기준을 넘으면 알람으로 알림 | `pm2 logs` · Nginx의 access.log · error.log | 서비스를 계속 운영할 때 | 46 |
| RDS | 설치 · 패치 · 백업을 AWS가 하는 관리형 데이터베이스 | TiDB Cloud | 데이터베이스를 서버와 같은 VPC에 둘 때 | 47 |
| CloudFront · ACM | 화면 파일을 사용자와 가까운 곳에서 보내고, 그 주소의 인증서를 발급 | S3 웹 사이트 주소(http) · API는 Nginx에 설정한 인증서 | 화면에 내 도메인을 붙일 때 | 48 |
| Lambda | 요청이나 이벤트가 있을 때만 함수를 실행 | PM2가 계속 켜 둔 study-blog-api | 가끔 실행하는 작업이 있을 때 | 49 |
| Amplify | push하면 화면을 빌드해 https 주소로 배포하고, 로그인 · 데이터베이스까지 함께 제공 (Vercel · Supabase와 같은 종류) | 화면은 S3에 직접 올린 dist, 로그인 · 글은 EC2의 Express 서버와 TiDB Cloud | 서버를 만들기 전에 서비스를 빠르게 공개할 때 | 50 |
| VPC와 서브넷 | AWS 안에 내 네트워크를 두고, 인터넷에 공개할 서버만 나눔 | 리전마다 있는 기본 VPC · 보안 그룹 | AWS에 데이터베이스를 둘 때 | 51 |

로드 밸런서와 자동 확장은 33장에, 같은 일을 하는 GCP 서비스의 이름은 52장 표에 있습니다.

## 요금 — 강사 화면 (AWS는 2026년 11월 27일 기준, 장표 54장)

- **EC2** — 인스턴스는 실행 중인 시간만큼, 중지하면 인스턴스 요금은 멈추지만 EBS 볼륨(8GiB) 요금은 남습니다. 종료하면 루트 볼륨도 기본으로 함께 지워집니다(AWS 문서).
- **공인 IPv4 · 탄력적 IP** — 사용 중이든 쉬든 시간당 USD 0.005(Amazon VPC 요금 페이지). 인스턴스를 멈춰도 탄력적 IP는 계속 나갑니다.
- **Route 53** — 호스팅 영역 한 달 USD 0.50(처음 25개, 만든 지 12시간 안에 지우면 없음), .com 도메인 1년 USD 16.00(크레딧으로 낼 수 없음).
- **S3** — 저장한 양 · 요청 수 · 내보낸 양. 오늘의 dist는 한 달 1센트보다 적습니다(DAY 63 14장).
- **무료 플랜** — 가입 크레딧 USD 100에 활동으로 최대 USD 100, 6개월이 지나거나 크레딧을 다 쓰면 끝나고 계정이 닫힙니다. 90일 안에 유료 플랜으로 바꾸면 다시 씁니다(AWS 문서 Choosing a plan). 크레딧과 비용은 과금 정보 및 비용 관리 홈에서, 지출은 제로 지출 예산 메일로 봅니다(DAY 61 37장).
- **GitHub Codespaces** — 개인 무료 계정은 한 달 120 코어시간(2코어면 60시간) · 저장 15GB까지 무료이고, 결제 수단이 없으면 다 쓴 뒤에는 그달에 더 열리지 않습니다. 멈춘 codespace는 시간을 쓰지 않고 저장 공간만 씁니다(GitHub 문서).

## 수업을 마칠 때 — codespace (장표 55장)

1. `npm run preview`를 띄운 터미널에서 Ctrl + C, `pm2 save`로 켤 앱의 목록을 적어 둡니다.
2. https://github.com/codespaces → 그 codespace의 `…` → **Stop codespace**. 창만 닫으면 30분 동안 더 돕니다. 멈추면 공개한 포트는 Private으로 돌아갑니다.
3. 더 쓰지 않으면 같은 메뉴의 **Delete** — 안의 파일 · `.env`도 함께 지워지고 되돌릴 수 없습니다. 채운 배포점검표.md를 남겨 두려면 내용을 먼저 복사해 둡니다. 30일 동안 열지 않은 codespace는 저절로 지워집니다.

## AWS 자원 정리 순서 — 강사 화면 (장표 55장)

AWS에 배포한 서비스를 그만 쓸 때의 순서입니다. 오늘은 강사 화면으로 봅니다.

1. **A 레코드** — Route 53 → 호스팅 영역 → 내 도메인 → `api`의 A 레코드를 골라 삭제(다른 등록 업체면 그 업체의 DNS 화면). 탄력적 IP보다 먼저 지웁니다 — 남은 레코드를 다른 사람이 가로챌 수 있습니다(Route 53 문서). 도메인을 계속 쓰면 호스팅 영역은 지우지 않습니다(지우면 되돌릴 수 없음).
2. **탄력적 IP** — EC2 → 탄력적 IP → 주소를 고르고 작업 → 탄력적 IP 주소 연결 해제 → 다시 작업 → 탄력적 IP 주소 릴리스. 인스턴스를 종료해도 탄력적 IP는 계정에 남아 요금이 나갑니다.
3. **인스턴스** — EC2 → 인스턴스 → 인스턴스 상태 → 인스턴스 종료(삭제). 되돌릴 수 없습니다.
4. **버킷** — S3 → 버킷 → 비우기(버킷 이름 입력). 지울 때는 비운 뒤 삭제합니다 — 지운 버킷 이름은 다른 계정이 쓸 수 있어 AWS 문서는 비운 채 두기를 권합니다.
5. **확인** — 과금 정보 및 비용 관리 홈의 크레딧 · 비용, 콘솔 오른쪽 위 리전을 바꿔 가며 남은 자원이 없는지 봅니다.

## 오늘의 이름 — 수업용으로 정한 것

- 파일 이름 `배포점검표.md`와 표에 쓰는 이름 `화면주소` · `API주소` · `이름`, 절 번호 ①~⑪은 수업에서 정한 것입니다. `이름`은 codespace를 만들 때 GitHub이 정하는 이름의 자리입니다.
- `api.example.com` · `example.com`은 문서에 쓰라고 정해 둔 도메인(IANA · RFC 2606), `192.0.2.1` 같은 IP는 문서용 주소(RFC 5737)라 그대로 두지 않고 내 값으로 바꿉니다.
