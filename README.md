# DAY 64 · 도메인, HTTPS, Nginx 기초

DAY 62에 만든 codespace를 https://github.com/codespaces 에서 다시 열고, 터미널에서 오늘 코드로 옮깁니다(장표 39장).

```bash
git switch day64
git pull
```

오늘 쓰는 것은 `nginx` · `study-blog-api` · `study-blog-web`입니다.

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `nginx/study-blog-api` | **새 파일** — API 앞에 두는 Nginx 설정. codespace에서는 `/etc/nginx/sites-available/`에 그대로 복사하고, EC2에서는 `api.example.com`을 내 도메인으로 바꿔 넣음 (장표 40 · 57장) |
| `study-blog-api/` | **12판** — DAY 63의 11판에서 아래 한 파일만 바뀜 |
| `study-blog-api/app.ts` | 25~26번 줄 — `app.set('trust proxy', 'loopback')`와 주석 (장표 44장) |
| `study-blog-api/` 나머지 | DAY 63 11판 그대로(routes · middlewares · db.ts · redis.ts · errors.ts · models.ts · env.ts · tsconfig.json · openapi.json · Postman 컬렉션 · package.json · package-lock.json · .env.example · SQL · 본문 JSON · 그림) |
| `study-blog-web/` | DAY 63 판에서 `.env.example` 주석 한 줄(4번 줄)과 README 두 줄만 바뀜 — 코드는 그대로 |

`node_modules` · `dist` · `.env` · `.env.local` · `uploads`는 들어 있지 않습니다. codespace에서 `git switch day64`를 치면 세 폴더가 들어 있어 따로 내려받지 않습니다(장표 39장).

### 정한 배포 구조 — 화면은 S3 그대로, API만 Nginx 뒤의 `https://api.도메인`

- DAY 61 43장의 배포 구조(화면 파일은 S3, API는 EC2)와 DAY 63의 S3 화면, 커리큘럼 Day65의 이수 후 기대 효과 「EC2와 S3 기반 통합 배포 흐름을 점검할 수 있음」을 따라 화면은 S3에 둡니다.
- S3 웹 사이트 엔드포인트는 HTTPS가 되지 않으므로(AWS 문서 — 「Amazon S3 website endpoints do not support HTTPS or access points.」), 화면까지 내 도메인 · HTTPS로 열려면 CloudFront(또는 Amplify Hosting)와 버지니아 북부 리전의 ACM 인증서가 더 필요합니다. 오늘은 문서로만 살펴봅니다(장표 49장).
- 그래서 배포할 때는 API에 도메인 · HTTPS를 붙입니다. 화면(http)이 API(https)를 부르는 것은 혼합 콘텐츠가 아니고, 화면을 나중에 HTTPS로 옮겨도 API가 이미 https라 막히지 않습니다(장표 54장).
- API의 주소만 바뀌므로 화면의 `VITE_API_URL`만 고쳐 다시 빌드하고, 서버 `.env`의 `CORS_ORIGIN`(화면의 주소)은 그대로 둡니다. codespace에서 8080 포트 대신 80 포트로 부르게 바꿀 때도 같습니다(장표 50 · 53장).

### 12판에서 바꾼 까닭

- **app.ts 25~26번 줄** — Nginx를 앞에 두면 Node가 받는 요청은 모두 같은 서버의 Nginx(127.0.0.1)에서 옵니다. 그러면 로그인 시도 제한(DAY 57 — `middlewares/limiter.ts`)이 모든 사용자를 한 IP로 세고, 요청 로그(combined)의 맨 앞도 127.0.0.1이 됩니다. `app.set('trust proxy', 'loopback')`은 127.0.0.1(loopback)에서 온 요청이면 `X-Forwarded-For`에서 사용자의 IP를 읽어 `req.ip`로 씁니다(Express 문서 Express behind proxies). 장표 43 · 44장의 기록은 같은 limiter.ts를 쓰는 DAY 58 판(TypeScript)에 이 두 줄을 넣고 내 컴퓨터에서 받은 것입니다.
- codespace에서도 같은 일이 있습니다. GitHub의 포트 전달은 서버 안에서 연결하고 사용자의 IP를 `X-Forwarded-For`에 적어 보냅니다. day62 · day63 코드는 요청 로그의 맨 앞이 `::1`(자기 자신)이고 로그인하면 express-rate-limit이 `ERR_ERL_UNEXPECTED_X_FORWARDED_FOR` 오류를 남기는데(응답은 정상), 12판에서는 요청한 컴퓨터의 공인 IP가 찍히고 이 오류가 나오지 않습니다(장표 60장).
- `true`가 아니라 `'loopback'`인 까닭 — `true`면 `X-Forwarded-For`의 맨 왼쪽 값을 그대로 믿어 사용자가 보낸 값으로 IP를 바꿀 수 있고(Express 문서의 경고), express-rate-limit도 `ERR_ERL_PERMISSIVE_TRUST_PROXY` 오류를 남깁니다. `'loopback'`은 같은 서버의 Nginx만 믿습니다.
- 두 줄(주석 · 설정)과 빈 줄 하나를 더해 그 아래 줄 번호가 3씩 밀렸습니다 — ① 요청 로그 28~29, ② CORS 31~32, ⑧ 67~69, ⑨ 71~73, app.listen 75~78번 줄.
- API의 주소 · 응답은 바뀌지 않아 openapi.json · Postman 컬렉션 · .env.example은 11판 그대로입니다.

### study-blog-web에서 바꾼 곳

- `.env.example` 4번 줄에 `# 도메인과 HTTPS를 붙인 API면 https://api.도메인 (DAY64)` 주석을 더했습니다.
- `README.md` 「실행 방법」에 80 포트의 API와 도메인을 붙인 API의 줄을 하나씩 더했습니다. src의 코드는 DAY 63 판과 같습니다.

## 준비 (장표 8장)

1. **GitHub 로그인** — https://github.com/codespaces 에 DAY 62에 만든 codespace가 보이는지 봅니다. 지웠다면 DAY 62 README 「Codespaces에서 하는 차례」의 ①~⑥과 DAY 63 README의 ② · ④를 다시 한 뒤(만드는 주소의 끝은 `/tree/day64`) 오늘의 ②부터 합니다.
2. **.env와 .env.local** — `study-blog-api/.env`(DB · Redis · JWT · `CORS_ORIGIN`)와 `study-blog-web/.env.local`은 DAY 62 · 63에 적은 값이 그대로 남아 있습니다. 오늘은 `.env.local`의 `VITE_API_URL` 한 줄만 고칩니다.
3. **포트** — 80 포트는 저절로 목록에 나오지 않아 포트 탭에서 직접 더합니다. 80은 Public, 8080은 Private으로 둡니다.
4. **내 컴퓨터의 터미널** — 밖에서 `curl`로 확인할 때 씁니다(Mac은 터미널, Windows는 PowerShell).

## Codespaces에서 하는 차례

장표의 명령(39 · 41 · 52 · 53 · 58장)이 이 블록을 그대로 씁니다. ①~⑤는 codespace의 터미널, ⑥은 내 컴퓨터의 터미널입니다. `이름`은 codespace 이름이고, echo가 주소를 찍어 줍니다.

```bash
# ① codespace — 다시 연 뒤 day64 코드 · API
git switch day64
git pull
cd study-blog-api
pm2 resurrect
# ② codespace — Nginx 설치와 확인
sudo apt update
sudo apt install nginx
sudo service nginx start
curl -I http://localhost/
# ③ codespace — Nginx 설정 켜기 (내용은 nginx/study-blog-api)
sudo cp ../nginx/study-blog-api /etc/nginx/sites-available/
sudo ln -s /etc/nginx/sites-available/study-blog-api /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo service nginx reload
curl -i http://localhost/
# ④ codespace — 80 포트만 공개 (먼저 포트 탭 → 「포트 추가」 → 80)
gh codespace ports visibility 80:public 8080:private -c $CODESPACE_NAME
echo https://$CODESPACE_NAME-80.app.github.dev
# ⑤ codespace — 화면 다시 빌드 (echo가 찍은 주소를 .env.local의 VITE_API_URL에)
cd ../study-blog-web
code .env.local
npm run build
grep -o 'https://[a-z0-9-]*-80.app.github.dev' dist/assets/*.js
npm run preview
# ⑥ 내 컴퓨터 — 밖에서 확인 (Windows PowerShell은 curl.exe)
curl -i https://이름-80.app.github.dev/
curl -i -H "Origin: https://이름-4173.app.github.dev" https://이름-80.app.github.dev/posts
```

차례마다 볼 것

| 차례 | 이렇게 되면 됨 (장표) |
|---|---|
| ① 다시 열기 | https://github.com/codespaces 에서 codespace 이름을 눌러 엽니다. `git switch day64` → `Switched to a new branch 'day64'` — 고친 파일 때문에 멈추면 `git restore .` 뒤 다시(.env · .env.local은 그대로 남음). `pm2 resurrect` → `Process … restored`. 멈추지 않고 켜 둔 codespace면 `pm2 restart study-blog-api`로 12판을 읽게 함. `npm install`은 치지 않아도 됨 — package.json이 DAY 63과 같음 (39장) |
| ② 설치 | 설치를 이어 갈지 물으면 `Y`(20초쯤). `service nginx start` → `* Starting nginx nginx  [ OK ]`. `curl -I` → `HTTP/1.1 200 OK` · `Server: nginx/1.24.0 (Ubuntu)`. 브라우저로 보려면 포트 탭 → **포트 추가** → `80` 적고 Enter → 그 줄의 주소를 열면 Welcome to nginx! (Private이어도 로그인한 내 브라우저에서는 열림) (39장) |
| ③ 설정 | `nginx -t` → `syntax is ok` · `test is successful`. `reload` → `[ OK ]`. `curl -i http://localhost/` → `Server: nginx/1.24.0 (Ubuntu)`와 `{"data":"공부 노트 API"}` — Nginx가 받아 Node로 넘긴 응답. codespace에서는 `server_name`의 `api.example.com`을 고치지 않아도 됨(켜 둔 설정이 이 하나뿐이라 다른 이름으로 온 요청도 이 블록이 받음) (40 · 41장) |
| ④ 포트 | 성공하면 아무것도 찍지 않고, 포트 탭의 표시 여부가 80은 Public, 8080은 Private이 됨. 포트 탭의 목록에 없는 포트를 적으면 `404 Not Found` 오류. 안 되면 포트 탭 → 80 오른쪽 클릭 → 포트 가시성 → Public (52장) |
| ⑤ 화면 | `code .env.local`로 열어 마지막 줄을 `VITE_API_URL=https://이름-80.app.github.dev`로 고치고(echo가 찍은 주소 그대로, 끝에 `/` 없이) 저장 → `npm run build` → `grep`이 같은 주소를 찍으면 됨. `npm run preview` → 알림의 **브라우저에서 열기** → 글 목록. 서버 `.env`의 `CORS_ORIGIN`은 DAY 63 그대로 (50 · 53장) |
| ⑥ 확인 | `HTTP/2 200`과 `server: nginx/1.24.0 (Ubuntu)`. 둘째 명령의 응답에는 `access-control-allow-origin: https://이름-4173.app.github.dev`. `302`가 나오면 80이 Private — ④를 다시 (59장) |

- 브라우저에서 `https://이름-80.app.github.dev/posts`를 처음 열면 개발 중인 포트라는 GitHub의 안내가 나올 수 있습니다 — 내 codespace의 주소인지 보고 Continue를 누릅니다.
- 요청 로그는 `pm2 logs study-blog-api`와 `sudo tail /var/log/nginx/access.log`에서 봅니다. 브라우저로 연 요청은 앱의 로그 맨 앞이 내 공인 IP, Nginx의 로그 맨 앞이 127.0.0.1입니다 — Nginx 앞에 GitHub의 포트 전달이 있기 때문입니다(장표 60장).
- codespace를 멈췄다 다시 열면 앱도 Nginx도 꺼져 있고 포트는 Private입니다. `pm2 resurrect` → `sudo service nginx start` → ④의 차례로 다시 켭니다. 설치한 Nginx와 설정 파일은 그대로 남아 있습니다.
- 수업이 끝나면 https://github.com/codespaces 에서 codespace를 멈춥니다(`…` → **Stop codespace**). 지우지 않습니다 — DAY 65에도 이어 씁니다.

## 참고 — EC2에 도메인 · HTTPS를 붙이는 차례

수업에서는 다루지 않는 참고 자료입니다. 내 서비스를 AWS에 올리는 날 이 표와 명령대로 합니다. `api.example.com` 자리에는 내 도메인(api 서브도메인)을, `버킷이름`에는 내 버킷의 이름을 적습니다. ⑧ · ⑩은 내 컴퓨터, ④~⑦은 SSH로 접속한 서버(DAY 62 21장 — 주소는 이제 탄력적 IP)에서 칩니다. ① · ② · ③ · ⑪의 콘솔 차례는 아래 표에 있습니다. ⑦은 인증 기관 Let's Encrypt의 인증서를 Certbot이라는 프로그램으로 받아 Nginx에 설정하는 방법입니다. 인증서가 무엇이고 왜 필요한지는 장표 25~28장에 있습니다.

```bash
# ① 콘솔 — 탄력적 IP 할당 · 연결, 보안 그룹에 HTTP 80 · HTTPS 443 더하기 (아래 표)
# ② 도메인의 DNS — A 레코드 api → 탄력적 IP (아래 표)
# ③ 콘솔 — Route 53 호스팅 영역의 api 레코드 값이 탄력적 IP인지 (아래 표)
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
cd oz-react07/study-blog-api
git switch day64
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
# ⑨ S3 콘솔 — 옛 파일을 지우고 dist 안의 파일 업로드 (DAY 63 44장)
# ⑩ 내 컴퓨터 — 확인 (Windows PowerShell은 curl.exe)
curl -I http://api.example.com
curl -i -H "Origin: http://버킷이름.s3-website.ap-northeast-2.amazonaws.com" https://api.example.com/
# ⑪ 콘솔 — 화면이 https://api.example.com에서 글을 받으면 보안 그룹의 8080 규칙 지우기
```

차례마다 볼 것

| 차례 | 이렇게 되면 됨 (장표) |
|---|---|
| ③ 도메인 | 호스팅 영역의 `api` 줄이 유형 A · 값 탄력적 IP. ④까지 마친 뒤 브라우저로 `http://api.도메인`을 열어 Welcome to nginx!가 나오면 도메인이 서버에 연결된 것 (13장) |
| ④ Nginx | 설치를 이어 갈지 물으면 Y. EC2에서는 설치하면 저절로 켜져 `systemctl status`에 `active (running)`. 브라우저로 `http://탄력적IP`를 열면 Welcome to nginx! 기본 페이지 (39장) |
| ⑤ 설정 | `sudo nano`로 `nginx/study-blog-api`의 내용을 붙여 넣고 `api.example.com`을 내 도메인으로 → Ctrl + O · Enter · Ctrl + X. `nginx -t`가 오류 없이 끝나면 `reload` (40 · 41장) |
| ⑥ 12판 | DAY 62에 수업 저장소를 받은 폴더에서 침(내 저장소를 받은 폴더면 `git switch` 없이 `git pull`만). `pm2 restart` 뒤 `pm2 logs study-blog-api`의 요청 줄 맨 앞이 내 컴퓨터의 공인 IP (127.0.0.1이 아님) (44장) |
| ⑦ Certbot | 처음 실행하면 메일 주소 · 약관 동의 · EFF 메일 공유를 물음. 끝나면 `https://api.example.com/`이 열리고, 주소창 왼쪽 아이콘을 누르면 「이 연결은 안전합니다」. `renew --dry-run`이 오류 없이 끝남 |
| ⑧ 빌드 | `grep`이 `https://api.example.com`(내 도메인)을 찍으면 됨 — `http://…:8080`이 남아 있으면 고치지 않고 빌드한 것 (53장) |
| ⑨ 업로드 | DAY 63 44장과 같은 차례 — 옛 `assets`의 파일을 지우고 dist 안의 파일을 다시 올림 |
| ⑩ 확인 | `curl -I http://…`은 `301` · `Location: https://…`(Certbot이 80 블록에 더한 `return 301` — 도메인이 아닌 `http://탄력적IP`로 오면 404). `curl -i -H "Origin: …"`의 응답 헤더에 `Access-Control-Allow-Origin: http://버킷이름.s3-website…` (45 · 50장) |
| ⑪ 8080 | 화면(S3 웹 사이트 엔드포인트)에 글 목록이 나오고 개발자 도구 Network에 `https://api.도메인/posts` 200이 보인 뒤 8080 규칙을 지움 (45장) |

- `pm2 restart`는 `.env`를 다시 읽지만 12판에서 `.env`는 바꾸지 않습니다. `CORS_ORIGIN`은 DAY 63의 S3 웹 사이트 엔드포인트 그대로입니다.
- 인증서는 같은 이름으로 7일에 5장까지만 발급됩니다(Let's Encrypt 발급 제한). 연습은 `sudo certbot renew --dry-run`처럼 시험 서버를 쓰는 명령으로 합니다.

### ① · ② · ③ · ⑪의 콘솔 차례 (장표 13 · 45장)

메뉴 이름은 AWS 문서(한국어 판)의 이름입니다. 장표의 Route 53 그림은 앞선 수업 때의 콘솔이라 지금 화면의 글자 · 자리가 조금 다를 수 있습니다.

| 차례 | 콘솔에서 | 고르는 값 |
|---|---|---|
| ① 탄력적 IP 할당 | EC2 → 왼쪽 「네트워크 및 보안」 → 「탄력적 IP」 → 「탄력적 IP 주소 할당」 | Amazon의 IPv4 주소 풀(기본값) → 할당 |
| ① 탄력적 IP 연결 | 할당한 주소를 고르고 「작업」 → 「탄력적 IP 주소 연결」 | 리소스 유형 「인스턴스」 → API 서버의 인스턴스 → 연결. 원래 공인 IP는 반납되므로 ssh 주소도 탄력적 IP로 바뀜 |
| ① 보안 그룹 | EC2 → 인스턴스 → 「보안」 탭의 보안 그룹 → 「인바운드 규칙 편집」 → 「규칙 추가」 | HTTP · 80 · 0.0.0.0/0, HTTPS · 443 · 0.0.0.0/0 → 「규칙 저장」 (22는 내 IP 그대로) |
| ② DNS 레코드 | Route 53 → 「호스팅 영역」 → 내 도메인 → 「레코드 생성」 (다른 등록 업체면 그 업체의 DNS 관리 화면) | 레코드 이름 `api` · 레코드 유형 A · 값 탄력적 IP (TTL은 기본값 300초 그대로) |
| ③ 레코드 확인 | 같은 호스팅 영역의 레코드 목록 | `api` 줄의 값이 ①에서 할당한 탄력적 IP와 같은지 |
| ⑪ 8080 닫기 | 같은 「인바운드 규칙 편집」 | 화면이 `https://api.도메인`으로 글을 받는 것을 본 뒤 사용자 지정 TCP · 8080 규칙 삭제 |

- 탄력적 IP를 해제할 때는 그 IP를 적은 A 레코드도 지웁니다(Route 53 문서 — 남은 레코드를 다른 사람이 가로챌 수 있음).
- Route 53의 「레코드 생성」을 마치면 보통 60초 안에 Route 53 서버 전체에 퍼집니다(Route 53 문서).

## 배포할 때 바꾸는 값 (장표 51 · 53 · 57장)

| 값 | 적는 곳 | 오늘 — Codespaces | EC2 · S3에 배포할 때 |
|---|---|---|---|
| `VITE_API_URL` — 화면이 부를 API의 주소 | `study-blog-web/.env.local` → 다시 빌드 | `https://이름-80.app.github.dev` | `https://api.도메인` |
| `server_name` — Nginx가 받을 도메인 | `/etc/nginx/sites-available/study-blog-api` | `api.example.com` 그대로 | `api.도메인` (인증서의 도메인과 같게) |
| `CORS_ORIGIN` — API가 허락할 화면의 주소 | 서버의 `study-blog-api/.env` | DAY 63 그대로 — `https://이름-4173.app.github.dev` | DAY 63 그대로 — `http://버킷이름.s3-website.ap-northeast-2.amazonaws.com` |

## 자주 하는 실수 (장표 42 · 61장)

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `"systemd" is not running in this container …` | codespace에는 systemd가 없음 — `systemctl` 대신 `sudo service nginx start` · `status` · `reload` |
| 설정을 켰는데 계속 Welcome to nginx! | `sites-enabled/default`를 지우지 않았거나 `reload`를 치지 않음 — ③을 다시 |
| `sudo nginx -t`가 `[emerg] …` | 줄 끝의 `;` 빠짐 · `{ }` 짝 — 찍힌 파일 · 줄 번호를 고친 뒤 다시 `nginx -t` (오류가 있으면 `reload`해도 옛 설정 그대로) |
| `502 Bad Gateway` | Nginx 뒤의 Node가 꺼짐 — `pm2 list` · `pm2 logs study-blog-api`, `sudo tail /var/log/nginx/error.log` |
| 80 주소가 `302` | 80 포트가 Private — ④를 다시. 멈췄다 다시 연 codespace는 포트가 Private으로 돌아가 있음 |
| 80 주소가 `401` | Nginx가 꺼짐 — `sudo service nginx start`. codespace가 멈춰 있어도 401 |
| `gh codespace ports visibility`가 `404 Not Found` | 포트 탭에 그 포트가 없음 — 「포트 추가」로 80을 더한 뒤 다시 |
| 화면에 「글 목록을 받지 못했습니다 (Failed to fetch)」 | Network의 요청이 8080 주소면 `.env.local`을 고치지 않고 빌드한 것 — ⑤를 다시. 80 주소면 Console을 봄 — `… not equal to the supplied origin`이면 `CORS_ORIGIN`이 화면의 주소와 다름(DAY 63 README ④), `No 'Access-Control-Allow-Origin' header …`면 요청이 앱에 닿지 않음(내 컴퓨터에서 `curl -i`를 쳐 `302` · `401` · `502` — 이 표의 그 줄) |
| 로그인이 모든 사용자에게 429 · 로그의 IP가 모두 127.0.0.1 | 12판이 아님(trust proxy 없음) — `git switch day64` 뒤 `pm2 restart study-blog-api` |
| `npm run build`가 `error TS…`를 찍고 멈춤 | 타입 오류 — `tsc -b`가 먼저 검사해 오류가 있으면 dist를 만들지 않음(DAY 41 12 · 20장). 찍힌 파일 · 줄을 고친 뒤 다시 빌드 |
| 1MB에 가까운 그림을 올리면 Nginx의 413 | `client_max_body_size`가 빠짐 — `nginx/study-blog-api` 그대로 2m |
| EC2 — 탄력적 IP로는 열리는데 도메인으로는 열리지 않음 | A 레코드의 값이 탄력적 IP와 다르거나, 값을 고친 지 5분(TTL 300초)이 지나지 않음 — Route 53의 `api` 레코드 값을 확인한 뒤 기다림 |
| EC2 — `sudo certbot --nginx`가 도메인 확인에서 실패 | 보안 그룹에 80이 없거나, A 레코드가 이 서버를 가리키지 않거나, `server_name`이 `-d`의 이름과 다름 — 80 규칙 · Route 53의 A 레코드 · 설정 파일 |
| EC2 — ssh가 시간 초과 | 탄력적 IP를 연결해 공인 IP가 바뀜 — ssh 주소를 탄력적 IP로 |
| EC2 — 화면의 요청이 한참 기다리다 실패 | `VITE_API_URL`이 옛 `http://…:8080`인 채 8080을 닫음(시간 초과 — DAY 62 43장) — ⑧ · ⑨를 다시 |

## 요금 (2026년 11월 27일 기준)

- **탄력적 IP** — 공인 IPv4 주소는 실행 중인 인스턴스의 주소든 쉬는 탄력적 IP든 시간당 USD 0.005입니다(Amazon VPC 요금 페이지). 인스턴스에 연결해 두면 원래의 공인 IP 대신이라 요금이 늘지 않지만, 인스턴스를 중지해도 탄력적 IP의 요금은 나갑니다. 무료 플랜에서는 크레딧에서 나갑니다(DAY 61 20장). 쓰지 않을 때는 연결을 끊고 해제합니다(해제한 주소는 다른 계정에 할당되지 않았으면 AWS CLI로 되찾을 수도 있지만, 되찾는다고 보장되지는 않음 — EC2 문서 「After you release your Elastic IP address, you might be able to recover.」).
- **도메인** — Route 53의 .com은 1년에 USD 16.00(등록 · 갱신 — Route 53 도메인 가격표), 호스팅 영역은 한 달 USD 0.50(처음 25개), DNS 쿼리는 100만 건에 USD 0.40입니다. 도메인 등록 요금은 크레딧(Promotional Credit)으로 낼 수 없습니다(가격표). 다른 등록 업체에서 사도 되고, 그때는 그 업체의 DNS에 A 레코드를 둡니다.
- **인증서** — Let's Encrypt는 요금을 받지 않습니다(Let's Encrypt FAQ). AWS의 ACM 공개 인증서도 추가 요금이 없습니다(ACM 요금 페이지, 2026년 12월 30일). 로드 밸런서 · CloudFront에 붙인 인증서는 ACM이 갱신까지 하지만, 내보내서 EC2의 Nginx에 넣은 인증서는 갱신될 때마다 서버에 다시 넣는 일을 직접 해야 합니다(ACM 문서).
- codespace의 무료 시간은 DAY 62 README 「codespace 멈추기와 다시 열기」를 봅니다.

## 오늘의 이름 — 수업용으로 정한 것

- 설정 파일 이름 `study-blog-api`(`/etc/nginx/sites-available/study-blog-api`)와 서브도메인 `api`는 수업에서 정한 이름입니다.
- `api.example.com`, `example.com`은 문서에 쓰라고 정해 둔 도메인(IANA · RFC 2606)이라, 배포할 때는 그대로 두지 않고 내 도메인으로 바꿉니다. `203.0.113.10` 같은 IP도 문서용 주소(RFC 5737)입니다.
