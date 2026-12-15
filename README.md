# DAY 64 · 도메인, HTTPS, Nginx 기초

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day64 https://github.com/GoodPineApple/oz-react07.git day64
```

오늘 쓰는 것은 `day64/nginx` · `day64/study-blog-api` · `day64/study-blog-web` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `nginx/study-blog-api` | **새 파일** — 서버의 `/etc/nginx/sites-available/study-blog-api`에 넣는 Nginx 설정 (장표 29 · 44장) |
| `study-blog-api/` | **12판** — DAY 63의 11판에서 아래 한 파일만 바뀜 |
| `study-blog-api/app.ts` | 25~26번 줄 — `app.set('trust proxy', 'loopback')`와 주석 (장표 33장) |
| `study-blog-api/` 나머지 | DAY 63 11판 그대로(routes · middlewares · db.ts · redis.ts · errors.ts · models.ts · env.ts · tsconfig.json · openapi.json · Postman 컬렉션 · package.json · package-lock.json · .env.example · SQL · 본문 JSON · 그림) |
| `study-blog-web/` | DAY 63 판에서 `.env.example` 주석 한 줄(4번 줄)과 README 한 줄만 바뀜 — 코드는 그대로 |

`node_modules` · `dist` · `.env` · `.env.local` · `uploads`는 들어 있지 않습니다.

### 정한 배포 구조 — 화면은 S3 그대로, API만 Nginx 뒤의 `https://api.도메인`

- DAY 61 40장의 배포 구조(화면 파일은 S3, API는 EC2)와 DAY 63 14장(버킷을 DAY 64 · 65에도 씀), 커리큘럼 Day65의 이수 후 기대 효과 「EC2와 S3 기반 통합 배포 흐름을 점검할 수 있음」을 따라 화면은 S3에 둡니다.
- S3 웹 사이트 엔드포인트는 HTTPS가 되지 않으므로(AWS 문서 — 「Amazon S3 website endpoints do not support HTTPS or access points.」), 화면까지 내 도메인 · HTTPS로 열려면 CloudFront(또는 Amplify Hosting)와 버지니아 북부 리전의 ACM 인증서가 더 필요합니다. 오늘은 문서로만 살펴봅니다(장표 37장).
- 그래서 오늘은 API에 도메인 · HTTPS를 붙입니다. 화면(http)이 API(https)를 부르는 것은 혼합 콘텐츠가 아니고, 화면을 나중에 HTTPS로 옮겨도 API가 이미 https라 막히지 않습니다(장표 41장).
- 화면 주소는 바뀌지 않으므로 서버 `.env`의 `CORS_ORIGIN`(S3 웹 사이트 엔드포인트)은 그대로 둡니다. 바뀌는 것은 화면의 `VITE_API_URL`뿐입니다(장표 38 · 40장).

### 12판에서 바꾼 까닭

- **app.ts 25~26번 줄** — Nginx를 앞에 두면 Node가 받는 요청은 모두 같은 서버의 Nginx(127.0.0.1)에서 옵니다. 그러면 로그인 시도 제한(DAY 57 — `middlewares/limiter.ts`)이 모든 사용자를 한 IP로 세고, 요청 로그(combined)의 맨 앞도 127.0.0.1이 됩니다. `app.set('trust proxy', 'loopback')`은 127.0.0.1(loopback)에서 온 요청이면 Nginx가 붙인 `X-Forwarded-For`에서 사용자의 IP를 읽어 `req.ip`로 씁니다(Express 문서 Express behind proxies). 장표 32 · 33장의 기록은 같은 limiter.ts를 쓰는 DAY 58 판(TypeScript)에 이 두 줄을 넣고 내 컴퓨터에서 받은 것입니다.
- `true`가 아니라 `'loopback'`인 까닭 — `true`면 `X-Forwarded-For`의 맨 왼쪽 값을 그대로 믿어 사용자가 보낸 값으로 IP를 바꿀 수 있고(Express 문서의 경고), express-rate-limit도 `ERR_ERL_PERMISSIVE_TRUST_PROXY` 오류를 남깁니다. `'loopback'`은 같은 서버의 Nginx만 믿습니다.
- 두 줄(주석 · 설정)과 빈 줄 하나를 더해 그 아래 줄 번호가 3씩 밀렸습니다 — ① 요청 로그 28~29, ② CORS 31~32, ⑧ 67~69, ⑨ 71~73, app.listen 75~78번 줄.
- API의 주소 · 응답은 바뀌지 않아 openapi.json · Postman 컬렉션 · .env.example은 11판 그대로입니다.

### study-blog-web에서 바꾼 곳

- `.env.example` 4번 줄에 `# 도메인과 HTTPS를 붙인 API면 https://api.도메인 (DAY64)` 주석을 더했습니다(장표 40장). 각자의 `.env.local`은 마지막 줄만 `VITE_API_URL=https://api.도메인`으로 고칩니다.
- `README.md` 「실행 방법」에 도메인을 붙인 API의 줄 하나를 더했습니다. src의 코드는 DAY 63 판과 같습니다.

## 준비 (장표 8장)

1. **AWS 콘솔** — DAY 61의 IAM 사용자 developer01로 로그인하고, 오른쪽 위 리전이 아시아 태평양(서울)인지 봅니다.
2. **EC2** — DAY 62의 인스턴스가 실행 중이고 `pm2 list`의 study-blog-api가 online인지 봅니다.
3. **S3** — DAY 63의 버킷과 웹 사이트 엔드포인트(`http://버킷이름.s3-website.ap-northeast-2.amazonaws.com`)를 그대로 씁니다.
4. **GitHub** — study-blog-api 12판의 `app.ts`를 `npm run typecheck`로 확인한 뒤(DAY 53 12장) 내 저장소에 올립니다(VS Code 소스 제어 — 커밋 · 변경 내용 동기화).
5. **도메인** — 수업은 강사의 도메인으로 보여 줍니다. 도메인이 없으면 아래 「도메인이 없을 때」의 차례로 따라 합니다.

## 콘솔 차례 (장표 15 · 24장)

메뉴 이름은 AWS 문서(한국어 판)의 이름입니다. 장표의 Route 53 그림은 앞선 수업 때의 콘솔이라 지금 화면의 글자 · 자리가 조금 다를 수 있습니다.

| 차례 | 콘솔에서 | 고르는 값 |
|---|---|---|
| ① 탄력적 IP 할당 | EC2 → 왼쪽 「네트워크 및 보안」 → 「탄력적 IP」 → 「탄력적 IP 주소 할당」 | Amazon의 IPv4 주소 풀(기본값) → 할당 |
| ① 탄력적 IP 연결 | 할당한 주소를 고르고 「작업」 → 「탄력적 IP 주소 연결」 | 리소스 유형 「인스턴스」 → DAY 62의 인스턴스 → 연결. 원래 공인 IP는 반납되므로 ssh 주소도 탄력적 IP로 바뀜 |
| ① 보안 그룹 | EC2 → 인스턴스 → 「보안」 탭의 보안 그룹 → 「인바운드 규칙 편집」 → 「규칙 추가」 | HTTP · 80 · 0.0.0.0/0, HTTPS · 443 · 0.0.0.0/0 → 「규칙 저장」 (22는 내 IP 그대로) |
| ② DNS 레코드 | Route 53 → 「호스팅 영역」 → 내 도메인 → 「레코드 생성」 (다른 등록 업체면 그 업체의 DNS 관리 화면) | 레코드 이름 `api` · 레코드 유형 A · 값 탄력적 IP · TTL 300 |
| ⑪ 8080 닫기 | 같은 「인바운드 규칙 편집」 | 화면이 `https://api.도메인`으로 글을 받는 것을 본 뒤 사용자 지정 TCP · 8080 규칙 삭제 |

- 탄력적 IP를 해제할 때는 그 IP를 적은 A 레코드도 지웁니다(Route 53 문서 — 남은 레코드를 다른 사람이 가로챌 수 있음).
- Route 53의 「레코드 생성」을 마치면 보통 60초 안에 Route 53 서버 전체에 퍼집니다(Route 53 문서).

## 배포 차례

장표의 명령(12 · 13 · 28 · 30 · 22 · 23 · 40 · 45장)이 이 블록을 그대로 씁니다. `api.example.com` 자리에는 내 도메인(api 서브도메인)을, `버킷이름`에는 DAY 63의 버킷 이름을 적습니다. ③ · ⑧ · ⑩은 내 컴퓨터, ④~⑦은 SSH로 접속한 서버(DAY 62 20장 — 주소는 이제 탄력적 IP)에서 칩니다.

```bash
# ① 콘솔 — 탄력적 IP 할당 · 연결, 보안 그룹에 HTTP 80 · HTTPS 443 더하기 (위 표)
# ② 도메인의 DNS — A 레코드 api → 탄력적 IP, TTL 300 (위 표)
# ③ 내 컴퓨터 — 도메인이 탄력적 IP로 바뀌는지
dig api.example.com +noall +answer
# ④ 서버 — Nginx 설치와 확인
sudo apt update
sudo apt install nginx
sudo systemctl status nginx
# ⑤ 서버 — Nginx 설정 켜기 (내용은 nginx/study-blog-api)
sudo nano /etc/nginx/sites-available/study-blog-api
sudo ln -s /etc/nginx/sites-available/study-blog-api /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
# ⑥ 서버 — study-blog-api 12판 받기 (trust proxy)
cd ~/study-blog-api
git pull
pm2 restart study-blog-api
# ⑦ 서버 — 인증서 발급과 자동 갱신 확인 (Certbot의 Nginx 플러그인)
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/local/bin/certbot
sudo certbot --nginx -d api.example.com
sudo systemctl status snap.certbot.renew.timer
sudo certbot renew --dry-run
# ⑧ 내 컴퓨터 — 화면 다시 빌드 (study-blog-web, .env.local의 VITE_API_URL=https://api.example.com)
npm run build
grep -o 'https://api[a-z0-9.]*' dist/assets/*.js
# ⑨ S3 콘솔 — 옛 파일을 지우고 dist 안의 파일 업로드 (DAY 63 42장)
# ⑩ 내 컴퓨터 — 확인 (Windows PowerShell은 curl.exe)
curl -I http://api.example.com
curl -i -H "Origin: http://버킷이름.s3-website.ap-northeast-2.amazonaws.com" https://api.example.com/
# ⑪ 콘솔 — 화면이 https://api.example.com에서 글을 받으면 보안 그룹의 8080 규칙 지우기
```

차례마다 볼 것

| 차례 | 이렇게 되면 됨 (장표) |
|---|---|
| ③ dig | `api.example.com.` 줄의 끝이 탄력적 IP. 아직 옛 값이면 TTL만큼 기다림 (13장) |
| ④ Nginx | 설치를 이어 갈지 물으면 Y. `systemctl status`에 `active (running)`. 브라우저로 `http://탄력적IP`를 열면 Welcome to nginx! 기본 페이지 (28장) |
| ⑤ 설정 | `sudo nano`로 받은 `nginx/study-blog-api`의 내용을 붙여 넣고 `api.example.com`을 내 도메인으로 → Ctrl + O · Enter · Ctrl + X. `nginx -t`가 오류 없이 끝나면 `reload` (29 · 30장) |
| ⑥ 12판 | `pm2 restart` 뒤 `pm2 logs study-blog-api`의 요청 줄 맨 앞이 내 컴퓨터의 공인 IP (127.0.0.1이 아님) (33장). 12판은 package.json이 11판 그대로라 DAY 62 「코드를 고친 뒤 재배포」의 `npm install`은 치지 않아도 됨 |
| ⑦ Certbot | 처음 실행하면 메일 주소 · 약관 동의 · EFF 메일 공유를 물음. 끝나면 `https://api.example.com/`이 열리고 주소창에 자물쇠. `renew --dry-run`이 오류 없이 끝남 (22 · 23장) |
| ⑧ 빌드 | `grep`이 `https://api.example.com`(내 도메인)을 찍으면 됨 — `http://…:8080`이 남아 있으면 고치지 않고 빌드한 것 (40장) |
| ⑨ 업로드 | DAY 63 42장과 같은 차례 — 옛 `assets`의 파일을 지우고 dist 안의 파일을 다시 올림 |
| ⑩ 확인 | `curl -I http://…`은 `301` · `Location: https://…`(Certbot이 80 블록에 더한 `return 301` — 도메인이 아닌 `http://탄력적IP`로 오면 404). `curl -i -H "Origin: …"`의 응답 헤더에 `Access-Control-Allow-Origin: http://버킷이름.s3-website…` (38 · 47장) |
| ⑪ 8080 | 화면(S3 웹 사이트 엔드포인트)에 글 목록이 나오고 개발자 도구 Network에 `https://api.도메인/posts` 200이 보인 뒤 8080 규칙을 지움 (24 · 46장) |

- `pm2 restart`는 `.env`를 다시 읽지만 12판에서 `.env`는 바꾸지 않습니다. `CORS_ORIGIN`은 DAY 63의 S3 웹 사이트 엔드포인트 그대로입니다.
- Certbot은 같은 이름으로 7일에 5장까지만 발급됩니다(Let's Encrypt 발급 제한). 연습은 `sudo certbot renew --dry-run`처럼 시험 서버를 쓰는 명령으로 합니다.

## 도메인이 없을 때

수업은 강사 도메인으로 ②③⑦을 보여 줍니다. 도메인이 없으면 다음처럼 따라 합니다.

- **HTTP로 Nginx까지** — ① · ④ · ⑤ · ⑥은 그대로 합니다. `server_name`이 내 도메인과 맞지 않아도 Nginx 설정이 이 하나뿐이라(default를 지움) `http://탄력적IP`로 온 요청도 이 server 블록이 받습니다(nginx 문서 — 맞는 이름이 없으면 그 포트의 기본 서버). ⑧의 `VITE_API_URL`은 `http://탄력적IP`(포트 없이)로 빌드합니다. 화면이 http라 http API를 불러도 혼합 콘텐츠가 아닙니다.
- **HTTPS까지 해 보려면(선택)** — sslip.io처럼 IP가 든 이름을 IP로 돌려주는 공개 DNS 서비스를 쓸 수 있습니다. 탄력적 IP가 203.0.113.10이면 `203-0-113-10.sslip.io`를 `server_name`과 `sudo certbot --nginx -d 203-0-113-10.sslip.io`에 쓰고, `VITE_API_URL=https://203-0-113-10.sslip.io`로 빌드합니다. 다만 Let's Encrypt의 발급 제한은 등록 도메인(sslip.io 전체)마다 걸리고 sslip.io는 Public Suffix List에 없어 모든 사용자가 한도를 나눠 씁니다 — sslip.io 페이지는 한도가 250,000장까지 늘었지만 막히면 다른 이름이나 IP 주소 인증서를 쓰라고 적습니다(2026년 11월 27일 확인).

## 화면 다시 배포 (장표 40장)

1. study-blog-web의 `.env.local` 마지막 줄을 `VITE_API_URL=https://api.도메인`으로 고칩니다(끝에 `/` 없이).
2. `npm run build` — `tsc -b`가 타입을 검사한 뒤 빌드하고, JS 파일 이름(`index-….js`)이 바뀝니다.
3. S3 객체 탭에서 옛 `assets`의 파일을 골라 「삭제」하고 dist 안의 파일을 다시 업로드합니다(DAY 63 42장).
4. 웹 사이트 엔드포인트를 새로고침해 글 목록이 나오는지, 개발자 도구 Network에 `https://api.도메인/posts`가 보이는지 봅니다.

## 자주 하는 실수 (장표 31 · 48장)

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `dig`의 값이 탄력적 IP가 아님 | A 레코드의 값이 다르거나, 바꾼 지 TTL(300초)이 지나지 않음 — 레코드 값 확인 뒤 기다림 |
| `sudo certbot --nginx`가 도메인 확인에서 실패 | 보안 그룹에 80이 없거나, A 레코드가 이 서버를 가리키지 않거나, `server_name`이 `-d`의 이름과 다름 — 80 규칙 · `dig` · 설정 파일 |
| `sudo nginx -t`가 오류 | 줄 끝의 `;` 빠짐 · `{ }` 짝 — 고친 뒤 다시 `nginx -t` (오류가 있으면 `reload`해도 옛 설정 그대로) |
| `https://api.도메인/`이 502 Bad Gateway | Nginx 뒤의 Node가 꺼짐 — `pm2 list` · `pm2 logs study-blog-api`, `sudo tail /var/log/nginx/error.log` |
| 화면에 「글 목록을 받지 못했습니다 (Failed to fetch)」 | Console에 `blocked by CORS policy` — `CORS_ORIGIN`이 S3 주소와 다름. Network의 요청이 한참 기다리다 실패(시간 초과 — DAY 62 39장) — `VITE_API_URL`이 옛 `http://…:8080`인 채 8080을 닫음, ⑧ · ⑨를 다시 |
| `npm run build`가 `error TS…`를 찍고 멈춤 | 타입 오류 — `tsc -b`가 먼저 검사해 오류가 있으면 dist를 만들지 않음(DAY 41 12 · 20장). 찍힌 파일 · 줄을 고친 뒤 다시 빌드 |
| 로그인이 모든 사용자에게 429 · 로그의 IP가 모두 127.0.0.1 | 12판을 받지 않음(trust proxy 없음) — ⑥ |
| ssh가 시간 초과 | 탄력적 IP를 연결해 공인 IP가 바뀜 — ssh 주소를 탄력적 IP로 |
| 1MB에 가까운 그림을 올리면 Nginx의 413 | `client_max_body_size`가 빠짐 — 받은 설정 그대로 2m |

## 요금 (2026년 11월 27일 기준)

- **탄력적 IP** — 공인 IPv4 주소는 실행 중인 인스턴스의 주소든 쉬는 탄력적 IP든 시간당 USD 0.005입니다(Amazon VPC 요금 페이지). 인스턴스에 연결해 두면 원래의 공인 IP 대신이라 요금이 늘지 않지만, 인스턴스를 중지해도 탄력적 IP의 요금은 나갑니다. 무료 플랜에서는 크레딧에서 나갑니다(DAY 61 19장). 쓰지 않을 때는 연결을 끊고 해제합니다(해제한 주소는 다른 계정에 할당되지 않았으면 AWS CLI로 되찾을 수도 있지만, 되찾는다고 보장되지는 않음 — EC2 문서 「After you release your Elastic IP address, you might be able to recover.」).
- **도메인** — Route 53의 .com은 1년에 USD 16.00(등록 · 갱신 — Route 53 도메인 가격표), 호스팅 영역은 한 달 USD 0.50(처음 25개), DNS 쿼리는 100만 건에 USD 0.40입니다. 도메인 등록 요금은 크레딧(Promotional Credit)으로 낼 수 없습니다(가격표). 다른 등록 업체에서 사도 되고, 그때는 그 업체의 DNS에 A 레코드를 둡니다.
- **인증서** — Let's Encrypt는 요금을 받지 않습니다(Let's Encrypt FAQ). AWS의 ACM 공인 인증서는 로드 밸런서 · CloudFront 같은 연동 서비스에서만 무료이고, EC2의 Nginx에 쓰려면 내보내기 인증서(도메인당 USD 7 — 발급 · 갱신 때)가 필요합니다(ACM 요금 페이지).

## 오늘의 이름 — 수업용으로 정한 것

- 설정 파일 이름 `study-blog-api`(`/etc/nginx/sites-available/study-blog-api`)와 서브도메인 `api`는 수업에서 정한 이름입니다.
- `api.example.com`, `example.com`은 문서에 쓰라고 정해 둔 도메인(IANA · RFC 2606)이라 그대로 두지 않고 내 도메인으로 바꿉니다. `203.0.113.10` 같은 IP도 문서용 주소(RFC 5737)입니다.
