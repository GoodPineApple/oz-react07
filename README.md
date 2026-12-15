# DAY 65 · 통합 배포 및 AI 배포 체크리스트 점검

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day65 https://github.com/GoodPineApple/oz-react07.git day65
```

오늘 쓰는 것은 `day65/배포점검표.md`와 이 README입니다(장표 8장).

## 파일

| 파일 | 쓰는 곳 |
|---|---|
| `배포점검표.md` | 오늘 채우는 배포 점검표 — 절 ①~⑪, 줄마다 볼 것 · 어디서 · 명령 · 기대 결과 · 실제 결과 · 확인 칸 (장표 43 · 44장) |
| `README.md` | 이 문서 — 통합 점검 차례 · 오류가 보일 때 · 받은 체크리스트를 고칠 때 · 요금 · 정리 순서 |

코드 폴더는 없습니다. DAY 64 브랜치의 `study-blog-api/`(12판) · `study-blog-web/`(둘 다 TypeScript) · `nginx/study-blog-api`를 그대로 쓰고, 서버에도 DAY 64의 판이 올라가 있어야 합니다.

## 준비 (장표 8장)

1. **AWS 콘솔** — DAY 61의 IAM 사용자 developer01로 로그인하고, 오른쪽 위 리전이 아시아 태평양(서울)인지 봅니다.
2. **EC2** — DAY 62의 인스턴스가 실행 중이고 DAY 64에 연결한 탄력적 IP가 그대로인지 봅니다.
3. **S3** — DAY 63의 버킷과 웹 사이트 엔드포인트(`http://버킷이름.s3-website.ap-northeast-2.amazonaws.com`)를 그대로 씁니다.
4. **주소** — DAY 64의 `https://api.도메인`. 도메인 없이 따라 했다면 `http://탄력적IP`로 같은 점검을 하고, 배포점검표의 주소와 인증서 줄(3-1~3-3 · 5-3 · 5-4)은 건너뜁니다.
5. **배포점검표.md** — VS Code로 열고 맨 위 「표에 쓰는 이름」의 `S3주소` · `api.도메인` · `탄력적IP`에 넣을 내 값을 확인합니다. 표로 보려면 Markdown 미리 보기(⇧⌘V — Windows는 Ctrl+Shift+V)를 씁니다.

## 통합 점검 차례 (장표 16장)

장표의 점검 순서대로 배포점검표.md의 명령을 모았습니다. 주석의 번호가 점검표의 줄 번호이고, 기대 결과는 점검표의 「기대 결과」 칸에 있습니다. `S3주소` · `api.도메인` 자리에는 내 값을 넣습니다. 내 컴퓨터는 Mac 터미널 · Windows PowerShell(curl은 `curl.exe`), 서버는 SSH로 접속한 EC2(DAY 62 20장)입니다.

```bash
# ① 브라우저 — S3주소를 열고 개발자 도구의 Console · Network를 봄 (1-1~1-3)
# ② 내 컴퓨터 — study-blog-web 폴더에서 빌드한 API 주소와 올린 index.html (2-1~2-3)
grep -o 'https://api[a-z0-9.]*' dist/assets/*.js
grep -o 'http://[a-z0-9.]*:8080' dist/assets/*.js
ls dist/assets
curl -s S3주소/ | grep -o 'index-[A-Za-z0-9_-]*\.js'
# ③ 내 컴퓨터 — 주소와 http → https (3-1 · 3-2), 인증서는 브라우저 자물쇠 (3-3)
dig api.도메인 +noall +answer
curl -I http://api.도메인
# ④ 콘솔 — 인스턴스의 보안 탭 (4-1), 내 컴퓨터 — 8080이 닫혔는지 (4-2 — 시간 초과가 기대 결과)
curl --connect-timeout 5 http://api.도메인:8080/
# ⑤ 서버 — Nginx와 인증서 (5-1~5-4)
sudo nginx -t
sudo systemctl status nginx
sudo certbot certificates
sudo certbot renew --dry-run
# ⑥ 서버 — Node와 PM2 (6-1~6-3)
pm2 list
curl http://localhost:8080/
pm2 save
# ⑦ 서버의 study-blog-api 폴더 — 환경 변수 (7-1 · 7-2), 내 컴퓨터의 study-blog-web 폴더 (7-3)
cut -d= -f1 .env
node --env-file=.env -p "process.env.NODE_ENV"
cut -d= -f1 .env.local
# ⑧ 내 컴퓨터 — CORS와 API (8-1 · 8-2)
curl -i -H "Origin: S3주소" https://api.도메인/
curl -i https://api.도메인/posts
# ⑨ 서버 — 로그 (9-1~9-4) — pm2 logs는 Ctrl + C로 나옴
pm2 logs study-blog-api --lines 20
pm2 logs study-blog-api --err --lines 20
sudo tail /var/log/nginx/access.log
sudo tail /var/log/nginx/error.log
# ⑩ 내 컴퓨터 — 8-2를 60초 안에 한 번 더 (10-1 — X-Cache: MISS 뒤 HIT)
curl -i https://api.도메인/posts
# ⑪ 콘솔 — 과금 정보 및 비용 관리 홈 · 예산 · 남은 자원 (11-1~11-3)
```

- `pm2 logs`는 마지막 줄들을 찍은 뒤 새 줄을 기다립니다. Ctrl + C로 나와도 앱은 그대로 돕니다(DAY 62 32장).
- `cat .env`는 비밀번호까지 화면에 나오므로 강의실 화면에서는 `cut -d= -f1 .env`로 이름만 봅니다(DAY 62 27장). 점검표의 「실제 결과」 칸에도 비밀값은 적지 않습니다.
- Windows에는 grep · cut · dig가 없습니다 — 2-1 · 2-2는 VS Code에서 `dist/assets`의 JS 파일을 열어 찾고, 2-3은 `curl.exe -s S3주소/`의 출력에서 `index-….js`를 찾고, 3-1은 `nslookup api.도메인`, 7-3은 VS Code로 `.env.local`을 열어 봅니다. 서버(Ubuntu)의 명령은 그대로 칩니다.

## 코드가 읽는 환경 변수와 대조 (장표 20장)

받은 체크리스트의 「환경 변수를 설정한다」는 코드가 실제로 읽는 이름과 서버 `.env`의 이름을 맞춰 보는 줄로 바꿉니다.

```bash
# study-blog-api 폴더 — 코드가 읽는 이름
grep -o "process\.env\.[A-Z_]*\|env('[A-Z_]*')" app.ts db.ts redis.ts routes/*.ts middlewares/*.ts
# study-blog-api 폴더 — 서버 .env에 있는 이름 (값은 나오지 않음)
cut -d= -f1 .env
# DAY 64 브랜치 폴더 — 화면이 읽는 이름
grep -rn 'import.meta.env' study-blog-web/src
```

- 코드가 읽는 이름은 PORT · NODE_ENV · CORS_ORIGIN(app.ts), DB_HOST · DB_PORT · DB_USER · DB_PASSWORD · DB_NAME · DB_SSL(db.ts), REDIS_URL(redis.ts), JWT_SECRET(routes/auth.ts · middlewares/auth.ts)입니다. app.ts의 셋은 `process.env.이름`으로 바로 읽어 없어도 서버가 켜지고(PORT는 8080, 요청 로그는 dev 형식, CORS는 `http://localhost:3000`만 허락), 나머지 여덟은 env.ts의 `env('이름')`으로 읽어 `.env`에 없으면 「.env에서 REDIS_URL 값을 찾지 못함」처럼 이름을 알려 주는 오류로 서버가 요청을 받지 못합니다(DAY 53 13장 · DAY 62 40장).
- 서버 `.env`에 없어도 되는 이름은 PORT 하나입니다 — app.ts 17번 줄 `const PORT = Number(process.env.PORT || 8080);`.
- 화면은 `src/api.ts` 한 곳에서 `VITE_API_URL` 하나만 읽습니다. `.env.local`에는 그 줄만 있으면 되고 비밀값을 두지 않습니다(값이 빌드한 JS에 글자로 들어감 — DAY 63 21장).

## 오류가 보일 때 (장표 26~29장)

화면은 대부분 「글 목록을 받지 못했습니다 (…)」입니다. 괄호 안의 글과 개발자 도구의 Console · Network로 나눕니다.

| 보이는 것 | 까닭 | 먼저 볼 곳 · 고치기 |
|---|---|---|
| Console `… has been blocked by CORS policy …` | 서버가 허락한 출처와 화면의 출처가 다름 | 서버 `.env`의 `CORS_ORIGIN`을 S3주소 그대로(끝에 `/` 없이) → `pm2 restart study-blog-api` (점검표 7-1 · 8-1) |
| Console `Mixed Content: …` | https 화면이 `http://` API를 부름 | `VITE_API_URL`을 https 주소로 다시 빌드 · 업로드 (2-1) |
| Console `net::ERR_CONNECTION_REFUSED` | 그 주소 · 포트에서 기다리는 프로그램이 없음 | Nginx(`sudo systemctl status nginx`) · PM2(`pm2 list`) (5-2 · 6-1) |
| Console `net::ERR_CONNECTION_TIMED_OUT` (한참 뒤) | 요청이 서버에 닿지 않음 | 보안 그룹 규칙 · 탄력적 IP · A 레코드 — 8080을 닫았는데 화면이 옛 `:8080` 주소로 빌드됨 (3-1 · 4-1 · 2-2) |
| 괄호 안 `Unexpected token '<'` | API 대신 HTML을 받음 | Network의 요청 주소 — `undefined/posts`면 `.env.local` 없이 빌드함, S3주소로 갔으면 `VITE_API_URL`에 화면 주소를 적음, `502` · `413`이면 Nginx의 오류 페이지 (1-2 · 2-1) |
| `502 Bad Gateway` (HTML) | Nginx 뒤의 Node에 닿지 못함 | `sudo tail /var/log/nginx/error.log` → `pm2 list` → `pm2 logs study-blog-api --err` → 고친 뒤 `pm2 restart study-blog-api` (9-4 · 6-1 · 9-2) |
| `413` (HTML) / `413` `본문이 너무 큽니다` · `파일이 너무 큽니다` | Nginx의 `client_max_body_size 2m` / express.json 10kb · multer 1MB | 보낸 곳이 Nginx(HTML)인지 Node(`{ error }`)인지 먼저 봄 (5-1) |
| `401` `토큰이 만료되었습니다` · `토큰이 올바르지 않습니다` · `로그인 세션이 없습니다. 다시 로그인하세요` | 1시간이 지난 토큰 · 다른 JWT_SECRET으로 만든 토큰 · Redis에 세션이 없음 | 다시 로그인, 서버 `.env`의 JWT_SECRET · REDIS_URL (7-1) |
| 로그인이 모두 `429` · 로그 맨 앞이 모두 127.0.0.1 | trust proxy가 없는 판 | study-blog-api 12판을 받아 `pm2 restart` (9-1 · 9-3) |

## 받은 체크리스트를 고칠 때 (장표 34~37장)

체크리스트 초안을 만드는 것은 강사가 수업에서 보여 줍니다. 받은 초안은 아래 네 기준으로 고칩니다.

1. **확인할 수 있는 문장으로** — 항목마다 볼 것 · 어디서 · 명령 · 기대 결과를 붙입니다. 「HTTPS를 적용한다」는 3-2(`curl -I http://api.도메인` → `301` · `Location: https://…`)처럼 바꿉니다. 오류가 기대 결과인 줄(4-2의 시간 초과)도 있습니다.
2. **구성도에 없는 항목은 뺌** — 우리 구성은 S3 · EC2 한 대 · Nginx · PM2 · TiDB Cloud · Redis Cloud입니다. Docker · Kubernetes · 오토 스케일링 · RDS처럼 칸이 없는 도구의 항목은 지금은 빼고, 로드 밸런서 · ACM 인증서 · CI/CD · CloudWatch처럼 같은 일을 우리 도구가 하면 그 도구의 명령으로 바꿉니다(Nginx · Let's Encrypt · `git pull` · `pm2 restart` · `pm2 logs`).
3. **우리 구성에서만 생기는 항목은 더함** — `CORS_ORIGIN` = S3주소 그대로, `VITE_API_URL`을 바꾸면 다시 빌드, 8080은 화면을 올린 뒤 닫기, trust proxy(12판), 인증서 만료일과 자동 갱신(Let's Encrypt는 2025년 6월 4일부터 만료 알림 메일을 보내지 않음), `client_max_body_size 2m`, 비용(탄력적 IP · 크레딧).
4. **구성도와 대조** — 구성도의 칸(S3 · DNS와 인증서 · 보안 그룹 · Nginx · Node · 환경 변수 · TiDB와 Redis · 계정과 비용)마다 점검표의 줄이 하나 이상 있는지 봅니다. 줄이 없는 칸이 빠진 항목입니다.

## 요금 (2026년 11월 27일 기준, 장표 38장)

- **EC2** — 인스턴스는 실행 중인 시간만큼, 중지하면 인스턴스 요금은 멈추지만 EBS 볼륨(8GiB) 요금은 남습니다. 종료하면 루트 볼륨도 기본으로 함께 지워집니다(AWS 문서).
- **공인 IPv4 · 탄력적 IP** — 사용 중이든 쉬든 시간당 USD 0.005(Amazon VPC 요금 페이지). 인스턴스를 멈춰도 탄력적 IP는 계속 나갑니다.
- **Route 53** — 호스팅 영역 한 달 USD 0.50(처음 25개, 만든 지 12시간 안에 지우면 없음), .com 도메인 1년 USD 16.00(크레딧으로 낼 수 없음 — DAY 64 14장).
- **S3** — 저장한 양 · 요청 수 · 내보낸 양. 오늘의 dist는 한 달 1센트보다 적습니다(DAY 63 14장).
- **무료 플랜** — 가입 크레딧 USD 100에 활동으로 최대 USD 100, 6개월이 지나거나 크레딧을 다 쓰면 끝나고 계정이 닫힙니다. 90일 안에 유료 플랜으로 바꾸면 다시 씁니다(AWS 문서 Choosing a plan). 크레딧과 비용은 과금 정보 및 비용 관리 홈에서, 지출은 제로 지출 예산 메일로 봅니다(DAY 61 34장).

## 수업 뒤 자원 정리 순서 (장표 39장)

그만 쓸 때의 순서입니다. 언제 정리할지는 강사가 안내합니다.

1. **A 레코드** — Route 53 → 호스팅 영역 → 내 도메인 → `api`의 A 레코드를 골라 삭제(다른 등록 업체면 그 업체의 DNS 화면). 탄력적 IP보다 먼저 지웁니다 — 남은 레코드를 다른 사람이 가로챌 수 있습니다(Route 53 문서). 도메인을 계속 쓰면 호스팅 영역은 지우지 않습니다(지우면 되돌릴 수 없음).
2. **탄력적 IP** — EC2 → 탄력적 IP → 주소를 고르고 작업 → 탄력적 IP 주소 연결 해제 → 다시 작업 → 탄력적 IP 주소 릴리스. 인스턴스를 종료해도 탄력적 IP는 계정에 남아 요금이 나갑니다.
3. **인스턴스** — EC2 → 인스턴스 → 인스턴스 상태 → 인스턴스 종료(삭제). 되돌릴 수 없습니다.
4. **버킷** — S3 → 버킷 → 비우기(버킷 이름 입력). 지울 때는 비운 뒤 삭제합니다 — 지운 버킷 이름은 다른 계정이 쓸 수 있어 AWS 문서는 비운 채 두기를 권합니다.
5. **확인** — 과금 정보 및 비용 관리 홈의 크레딧 · 비용, 콘솔 오른쪽 위 리전을 바꿔 가며 남은 자원이 없는지 봅니다.

## 오늘의 이름 — 수업용으로 정한 것

- 파일 이름 `배포점검표.md`와 표에 쓰는 이름 `S3주소` · `api.도메인` · `탄력적IP`, 절 번호 ①~⑪은 수업에서 정한 것입니다.
- `api.example.com` · `example.com`은 문서에 쓰라고 정해 둔 도메인(IANA · RFC 2606), `192.0.2.1` 같은 IP는 문서용 주소(RFC 5737)라 그대로 두지 않고 내 값으로 바꿉니다.
