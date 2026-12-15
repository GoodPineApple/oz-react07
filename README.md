# DAY 62 · EC2 서버 구축 및 Express API 배포

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day62 https://github.com/GoodPineApple/oz-react07.git day62
```

오늘 쓰는 것은 `day62/study-blog-api` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `study-blog-api/` | **10판** — 서버에 올리는 코드. DAY 60의 9판에서 아래 두 파일만 바뀜 |
| `study-blog-api/app.ts` | 25~26번 줄 ① 요청 로그 — `morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev')` (장표 28장) |
| `study-blog-api/.env.example` | 끝에 두 줄 — `# 서버(EC2)의 .env에만 …`, `# NODE_ENV=production` (장표 27장) |
| `study-blog-api/` 나머지 | DAY 60 9판 그대로(routes · middlewares · db.ts · redis.ts · errors.ts · models.ts · env.ts · tsconfig.json · openapi.json · Postman 컬렉션 · package.json · package-lock.json · SQL · 본문 JSON · 그림) |

`node_modules` · `.env` · `uploads`는 들어 있지 않습니다. 받은 `study-blog-api`(10판)는 각자 GitHub 저장소에 올려 둡니다(장표 8장).

### 10판에서 두 파일을 바꾼 까닭

- **app.ts ①** — DAY 57 31장 노트의 「서버에 올리면 combined처럼 IP · 시각이 든 형식을 고릅니다」와 DAY 58 30장의 NODE_ENV(「운영 서버에서는 production」)를 한 줄로 했습니다. 내 컴퓨터의 .env에는 NODE_ENV가 없어 지금처럼 dev 형식이고, 서버의 .env에 `NODE_ENV=production`을 넣으면 요청 로그가 combined 형식(요청한 컴퓨터의 IP · 시각 · User-Agent)이 됩니다 — 커리큘럼의 「환경 변수·포트·로그 점검」에서 밖에서 온 요청인지 로그로 확인합니다. 바뀐 곳은 23~24번 두 줄뿐이라 다른 줄 번호(⑧ 62~64 · ⑨ 66~68 · app.listen 70~73번 줄)는 9판과 같습니다.
- **.env.example** — 서버의 .env에 넣을 `NODE_ENV=production`을 주석으로 적어 두었습니다. 서버에서 `cp .env.example .env` 뒤 값을 채우고 맨 아래 줄의 `# `를 지웁니다.
- API의 주소 · 응답은 바뀌지 않아 openapi.json · Postman 컬렉션은 9판 그대로입니다.

## 준비 (장표 8장)

1. **AWS 콘솔** — DAY 61의 IAM 사용자 developer01로 로그인하고, 오른쪽 위 리전이 아시아 태평양(서울)인지 봅니다(EC2는 만든 리전에서만 보임).
2. **GitHub 저장소** — study-blog-api(10판) 폴더를 각자의 GitHub 저장소에 올립니다(VS Code 소스 제어 — 리포지토리 초기화 · 커밋 · GitHub에 게시). `.gitignore`에 `node_modules` · `.env` · `uploads`가 있어 비밀값은 올라가지 않습니다. 비공개 저장소면 서버에서 git clone할 때 비밀번호 자리에 GitHub의 personal access token을 넣습니다(GitHub 문서 About remote repositories).
3. **.env 값** — 내 컴퓨터의 study-blog-api/.env(TiDB Cloud의 DB_ 여섯 · JWT_SECRET · REDIS_URL)를 열어 둡니다. 서버의 .env에 같은 값을 적습니다.
4. **터미널** — Mac은 터미널, Windows는 PowerShell. `ssh`를 쳐서 명령이 있는지 봅니다(Windows는 10 build 1809 이상 — 없으면 설정 → 선택적 기능 → OpenSSH Client 추가).

## 인스턴스 만들기 (장표 10~17장)

EC2 콘솔 → **인스턴스 시작**. 메뉴 이름은 AWS 문서(한국어 판)의 이름이고, 장표의 화면 그림은 앞선 수업 때의 콘솔이라 지금 화면의 글자 · 자리가 조금 다를 수 있습니다.

| 설정 | 고르는 값 |
|---|---|
| 이름 및 태그 | `study-blog-api` |
| 애플리케이션 및 OS 이미지 | 빠른 시작 → Ubuntu → 「프리 티어 사용 가능」 표시가 있는 Ubuntu Server LTS |
| 인스턴스 유형 | `t3.micro`(프리 티어 사용 가능 · 2 vCPU · 1 GiB) |
| 키 페어(로그인) | 새 키 페어 생성 → 이름 `study-blog-key` · 유형 RSA · 형식 .pem → 키 페어 생성(브라우저가 study-blog-key.pem을 내려받음 — **이때 한 번만**) |
| 네트워크 설정 | 기본 VPC · 퍼블릭 IP 자동 할당 활성화 · 방화벽(보안 그룹) **보안 그룹 생성** — 규칙은 아래 표 |
| 스토리지 구성 | 루트 볼륨 기본값 |
| 요약 | 인스턴스 개수 1 → **인스턴스 시작** |

인스턴스 목록에서 인스턴스 상태가 「실행 중」, 상태 검사가 「3/3개 검사 통과」가 되면 **퍼블릭 IPv4 주소**(아래 명령의 `공인IP`)를 확인합니다.

### 보안 그룹 인바운드 규칙 (장표 15장)

| 유형 | 프로토콜 | 포트 범위 | 소스 | 까닭 |
|---|---|---|---|---|
| SSH | TCP | 22 | 내 IP | 내 컴퓨터에서만 SSH 접속 |
| 사용자 지정 TCP | TCP | 8080 | 위치 무관(0.0.0.0/0) | 누구나 API에 요청 |

- 인스턴스를 만든 뒤에는 EC2 → 보안 그룹 → 그 보안 그룹 → 인바운드 규칙 편집 → 규칙 추가 → 규칙 저장에서 고칩니다.
- 「내 IP」는 지금 내 컴퓨터의 공인 IP입니다. 강의실 · 집처럼 네트워크가 바뀌면 SSH가 시간 초과로 끊기므로 22번 규칙의 소스를 다시 「내 IP」로 고칩니다.
- 아웃바운드는 기본 규칙(모든 트래픽 허용) 그대로 — 서버가 TiDB Cloud · Redis Cloud · GitHub · npm에 연결합니다.
- 22번 소스가 내 IP뿐이면 콘솔의 「EC2 인스턴스 연결」(브라우저 터미널)은 연결되지 않습니다(서비스의 주소 범위를 허락해야 함) — 수업은 SSH 클라이언트로 접속합니다(장표 21장).

### 키 파일

- Mac — 키 파일이 있는 폴더에서 `chmod 400 study-blog-key.pem`(아래 ①).
- Windows — 파일 탐색기에서 .pem 파일 → 속성 → 보안 → 고급 → 상속 사용 안 함 → 현재 사용자만 남기고 나머지 권한을 지웁니다(AWS 문서).
- 키 파일은 프로젝트 폴더 밖에 두고, git · 채팅에 올리지 않습니다. 다시 내려받을 수 없습니다.

## 배포 차례

장표 45 · 46장(완성 코드)이 이 블록을 그대로 씁니다. `공인IP`는 콘솔의 퍼블릭 IPv4 주소, `사용자명`은 각자의 GitHub 아이디입니다. ①과 ⑥은 내 컴퓨터, ②~⑤는 SSH로 접속한 서버(프롬프트 `ubuntu@ip-…`)에서 칩니다.

```bash
# ① 내 컴퓨터 — 키 파일 권한과 접속 (키 파일이 있는 폴더에서, Windows는 PowerShell)
chmod 400 study-blog-key.pem
ssh -i study-blog-key.pem ubuntu@공인IP
# ② 서버 — 운영체제 업데이트와 Node.js 26 LTS (nvm)
sudo apt update
sudo apt upgrade -y
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash
\. "$HOME/.nvm/nvm.sh"
nvm install 26
node -v
# ③ 서버 — 코드 · 패키지 · .env (값은 내 컴퓨터의 .env와 같게, NODE_ENV=production)
git clone https://github.com/사용자명/study-blog-api.git
cd study-blog-api
npm install
cp .env.example .env
nano .env
cut -d= -f1 .env
# ④ 서버 — 한 번 켜서 연결 확인 (세 줄이 찍히면 Ctrl + C)
npm start
# ⑤ 서버 — PM2로 실행하고, 재부팅 뒤에도 켜지게 (pm2 startup이 찍은 sudo 줄을 그대로 실행)
npm install -g pm2
pm2 start app.ts --name study-blog-api --node-args="--env-file=.env"
pm2 list
pm2 logs study-blog-api
pm2 startup
pm2 save
# ⑥ 내 컴퓨터 — 외부 접속 테스트 (Windows PowerShell은 curl.exe)
curl http://공인IP:8080/
curl http://공인IP:8080/posts
```

차례마다 볼 것

| 차례 | 이렇게 되면 됨 (장표) |
|---|---|
| ① ssh | 처음 접속하면 서버의 키 지문을 묻습니다 → `yes`. Ubuntu 환영 글과 `ubuntu@ip-…:~$` 프롬프트 (20 · 21장) |
| ② nvm | 설치 스크립트 → `\. "$HOME/.nvm/nvm.sh"` → `nvm install 26` → `node -v`가 v26으로 시작. nvm 명령이 없다고 나오면 터미널을 새로 열거나 `source ~/.bashrc` (23장) |
| ③ .env | `nano .env`로 { } 자리에 내 컴퓨터 .env의 값을 적고, 맨 아래 `# NODE_ENV=production`의 `# `를 지움 → Ctrl + O · Enter로 저장, Ctrl + X로 나옴. `cut -d= -f1 .env` — 변수 줄은 = 앞의 이름만, 주석 줄은 그대로 찍힘. 이름 아홉(DB_HOST · DB_PORT · DB_USER · DB_PASSWORD · DB_NAME · DB_SSL · JWT_SECRET · REDIS_URL · NODE_ENV)이 모두 있으면 됨 (27장) |
| ④ npm start | 「데이터베이스에 연결했습니다」 → 「Redis에 연결했습니다」 → 「http://localhost:8080 에서 요청을 기다립니다」 → Ctrl + C (29장) |
| ⑤ pm2 | `pm2 list`의 status가 online, ↺가 늘지 않음. `pm2 logs`에 연결 두 줄. `pm2 startup`이 찍은 `sudo env PATH=…` 한 줄을 그대로 복사해 실행한 뒤 `pm2 save` (31~35장) |
| ⑥ curl | `{"data":"공부 노트 API"}` · 글 목록 JSON. 서버의 `pm2 logs`에 combined 형식 요청 줄(맨 앞이 요청한 컴퓨터의 공인 IP) (38 · 47 · 48장) |

- `pm2 start`는 꼭 **study-blog-api 폴더에서** 칩니다 — `--env-file=.env`는 지금 폴더의 .env를 읽습니다.
- 앱 파일이 `app.ts`여도 명령은 같습니다 — PM2(7.1.2 · 7.1.4)는 .ts 파일을 bun으로 실행하려 하고, bun이 없으면 node로 실행합니다(Node.js 26은 .ts를 바로 실행 — DAY 52 9장). 서버에는 bun을 설치하지 않으므로 node로 실행됩니다 — 내 컴퓨터에서 같은 명령으로 켠 앱의 `pm2 show study-blog-api`도 interpreter가 `node`(장표 31장 노트).
- `npm start`를 켜 둔 채 `pm2 start`를 치면 8080을 두 번 쓰게 되어 PM2 쪽 앱이 `EADDRINUSE`로 멈춥니다 — ④에서 Ctrl + C로 끈 뒤 ⑤.
- `cat .env`는 비밀번호까지 화면에 나오므로 강의실 화면에서는 `cut -d= -f1 .env`로 이름만 봅니다.

## 코드를 고친 뒤 재배포

```bash
# 내 컴퓨터에서 고친 코드를 npm run typecheck로 확인하고 GitHub에 올린 뒤 — 서버에서
cd ~/study-blog-api
git pull
npm install
pm2 restart study-blog-api
```

- 서버의 .env만 고쳤다면 `pm2 restart study-blog-api` 한 줄이면 됩니다(node가 켤 때마다 .env를 다시 읽음). `pm2 restart`가 찍는 「Use --update-env to update environment variables」는 처음 pm2 start를 칠 때의 셸 환경 변수를 그대로 쓴다는 안내이고, .env의 값과는 상관없습니다(장표 33장).

## 접속 점검

```bash
# 서버 — 앱만 확인 (보안 그룹을 거치지 않음)
curl http://localhost:8080/
# 서버 — 프로세스 · 오류 로그 · .env의 변수 이름
pm2 list
pm2 logs study-blog-api --err
cut -d= -f1 .env
```

서버 안에서는 되는데 밖에서 안 되면 보안 그룹(8080 규칙) · 바뀐 공인 IP를, 안에서도 안 되면 `pm2 list` · `pm2 logs`를 봅니다(장표 38장).

## 자주 하는 실수 (장표 39~42 · 49장)

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `ssh: connect to host … port 22: Operation timed out`(macOS의 글 — AWS 문서의 예는 Connection timed out) | 보안 그룹 22번의 소스가 지금 내 IP가 아님 · 공인 IP가 바뀜 — 소스를 「내 IP」로 다시, 콘솔에서 퍼블릭 IPv4 주소 확인 |
| `Permission denied (publickey)` | 사용자 이름(Ubuntu는 `ubuntu`) · `-i`의 키 파일 확인 |
| `WARNING: UNPROTECTED PRIVATE KEY FILE!` | 키 파일 권한이 넓음 — `chmod 400 study-blog-key.pem`, Windows는 파일 속성에서 내 사용자만 |
| `curl: (28) … Timeout was reached` | 요청이 인스턴스에 닿지 않음 — 보안 그룹 8080 규칙 · 공인 IP · 인스턴스가 실행 중인지 |
| `curl: (7) … Couldn't connect to server` | 그 포트에서 기다리는 앱이 없음 — `pm2 list` · `pm2 logs` |
| `pm2 list`는 online인데 응답이 없고 로그에 「Error: .env에서 REDIS_URL 값을 찾지 못함」 | .env에 REDIS_URL 줄이 없음 — redis.ts의 env()가 오류를 던져 app.listen까지 가지 못함(PM2의 status는 online). REDIS_URL을 넣고 `pm2 restart study-blog-api` |
| `pm2 list`는 online인데 응답이 없고 로그에 「Redis 오류 : connect ECONNREFUSED …」가 이어짐 | REDIS_URL의 호스트 · 포트로 연결하지 못함 — Redis에 연결해야 요청을 받음(app.ts ⑨). Redis Cloud의 호스트 · 포트를 다시 적고 `pm2 restart study-blog-api` |
| status errored · ↺ 15 · 로그에 `node: .env: not found` | study-blog-api 폴더에 .env가 없음 · 다른 폴더에서 pm2 start — .env를 만들고 그 폴더에서 다시 |
| ↺가 계속 오름 · 로그에 `SequelizeHostNotFoundError … ENOTFOUND` | .env의 DB_HOST가 틀림 — 고친 뒤 `pm2 restart study-blog-api` |
| `EADDRINUSE … :::8080` | 8080을 다른 프로세스(npm start로 켠 서버)가 쓰는 중 — 그 서버를 Ctrl + C |
| 재부팅 뒤 앱이 없음 | `pm2 startup`이 찍은 sudo 줄을 실행하지 않았거나 `pm2 save`를 하지 않음 |
| .pem · .env가 git에 올라감 | 키는 프로젝트 폴더 밖에, .env는 .gitignore에. 공개 저장소에 올라갔다면 그 값(TiDB 비밀번호 · JWT_SECRET · Redis 비밀번호)을 바꾸고 키 페어는 새로 만듦 |

## 인스턴스 중지 · 종료와 요금 (2026년 11월 기준, 장표 17장)

- **인스턴스 중지** — 인스턴스 요금은 멈추지만 EBS 볼륨(디스크) 요금은 남습니다. 다시 시작하면 **공인 IP가 바뀝니다** — ssh · curl의 주소를 콘솔에서 다시 확인합니다.
- **인스턴스 재부팅** — 공인 IP는 그대로입니다.
- **인스턴스 종료(삭제)** — 되돌릴 수 없고, 루트 볼륨도 기본으로 함께 지워집니다. **DAY 63~65에도 이 인스턴스를 쓰므로 종료하지 않습니다.**
- **공인 IPv4 주소** — 실행 중인 인스턴스의 주소도 시간당 USD 0.005(Amazon VPC 요금 페이지). 무료 플랜에서는 청구 없이 크레딧이 줄어듭니다(DAY 61 19장). 콘솔 홈의 비용 위젯과 크레딧을 봅니다.

## 오늘의 이름 — 수업용으로 정한 것

- 인스턴스 이름 `study-blog-api`, 키 페어 이름 `study-blog-key`, 보안 그룹 이름(예 `study-blog-api-sg`)은 수업에서 정한 이름입니다. 각자 다른 이름을 써도 됩니다.
- PM2의 앱 이름은 `study-blog-api`입니다(`pm2 logs study-blog-api` 등에서 씀).
