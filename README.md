# 7기 수업 코드

수업마다 브랜치 하나에 그날 수업의 완성 코드가 들어 있습니다. 받아서 켜 보고 장표의 코드와 비교합니다. 코드는 main이 아니라 `dayNN` 브랜치에 있습니다.

## 코드 받기

`oz-react` 폴더의 터미널에서 칩니다. `day28` 두 곳만 그날 번호로 바꿉니다.

```bash
git clone -b day28 https://github.com/GoodPineApple/oz-react07.git day28
cd day28/hello-react
npm install
npm run dev
```

- `oz-react` 폴더는 수업 코드를 모아 두는 폴더입니다. `oz-lecture` 밖에 새로 만들고 VS Code로 엽니다.
- 받은 코드는 고쳐도 됩니다. 다음 수업은 새 폴더로 받습니다.
- 이 저장소에는 push하지 않습니다. 도전과제는 내 cafe-order 저장소에 push합니다.
- DAY 43부터(데이터베이스)는 `study-blog/db` 폴더의 SQL 파일을 TiDB Cloud의 SQL Editor에 붙여 넣어 씁니다. `npm install` 은 하지 않아도 됩니다 — 그날 브랜치의 README를 봅니다.
- DAY 46 · 47도 `study-blog/db` 폴더의 파일을 씁니다(DAY 46은 MongoDB Atlas · Compass). DAY 48부터(Node.js · Express)는 그날 폴더에 들어가 `npm install` 뒤 그날 브랜치의 README 차례대로 켭니다.
- DAY 62~65(AWS 배포)는 내 컴퓨터에 받지 않고 GitHub Codespaces에서 합니다. DAY 62에 https://github.com/codespaces/new/GoodPineApple/oz-react07/tree/day62 에서 codespace를 만들고, 다음 날부터는 https://github.com/codespaces 에서 다시 열어 `git switch day63`처럼 그날 브랜치로 바꿉니다. 차례는 그날 브랜치의 README를 봅니다.
- `.env`가 필요한 날은 `.env.example`을 `.env`로 복사해 내 값을 적습니다. `.env`는 어디에도 올리지 않습니다.

## 코드가 꼬였을 때

맨 끝 폴더 이름을 `day28-2`처럼 바꿔 다시 받으면 강사가 올린 최신 코드가 새 폴더에 들어옵니다.

```bash
git clone -b day28 https://github.com/GoodPineApple/oz-react07.git day28-2
```

## 자주 나오는 오류

| 오류 | 까닭 · 고치는 법 |
|---|---|
| `fatal: destination path 'oz-react07' already exists …` | 맨 끝 폴더 이름을 안 적음 — `day29`처럼 적습니다 |
| `fatal: destination path 'day28' already exists …` | 같은 이름의 폴더가 있음 — 끝 이름을 `day28-2`로 바꿉니다 |
| `fatal: Remote branch day99 not found in upstream origin` | 브랜치 이름이 틀림 — 아래 목록에서 번호를 확인합니다 |
| `npm error enoent Could not read package.json` | 프로젝트 폴더 밖 — `cd hello-react`처럼 들어갑니다 |

## 브랜치 목록

| 수업 | 주제 | 브랜치 |
|---|---|---|
| DAY 28 | React 개요 및 JSX | `day28` |
| DAY 29 | React 상태 관리 기초 | `day29` |
| DAY 30 | 리스트 렌더링과 폼 처리 | `day30` |
| DAY 31 | React Router와 페이지 흐름 | `day31` |
| DAY 32 | React 스타일링 | `day32` |
| DAY 33 | Firebase 개요 및 인증 | `day33` |
| DAY 34 | Firebase 데이터 연동 및 배포 기초 | `day34` |
| DAY 35 | 상태 흐름 점검 및 인증 연동 강화 | `day35` |
| DAY 36 | Supabase와 서비스 완성 | `day36` |
| DAY 37 | Context API와 전역 상태 관리 개념 | `day37` |
| DAY 38 | React 상태 관리 | `day38` |
| DAY 39 | 커스텀 훅과 React 성능 최적화 기초 | `day39` |
| DAY 40 | Next.js 기초와 SEO/GEO | `day40` |
| DAY 41 | TypeScript 기초와 React 적용 | `day41` |
| DAY 42 | 프론트엔드 최종 정리 | `day42` |
| DAY 43 | 데이터베이스 개요 | `day43` |
| DAY 44 | MySQL 기본 개념과 데이터 조회 | `day44` |
| DAY 45 | 고급 SQL 및 최적화 | `day45` |
| DAY 46 | MongoDB 개요 및 CRUD | `day46` |
| DAY 47 | 데이터베이스 설계 및 트랜잭션 | `day47` |
| DAY 48 | Node.js 개요 및 환경 설정 | `day48` |
| DAY 49 | Node.js 비동기 처리 | `day49` |
| DAY 50 | Express 기본 개념 및 라우팅 | `day50` |
| DAY 51 | Middleware 및 API 설계 | `day51` |
| DAY 52 | ORM | `day52` |
| DAY 53 | MySQL 연동 및 실습 | `day53` |
| DAY 54 | MongoDB 연동 및 실습 | `day54` |
| DAY 55 | 비밀번호 암호화 및 인증 구현 | `day55` |
| DAY 56 | 파일 업로드 및 Express 활용 | `day56` |
| DAY 57 | API 오류 처리 및 테스트 | `day57` |
| DAY 58 | API 문서화 및 AI 명세 · 테스트 초안 설계 | `day58` |
| DAY 59 | In-memory DB 개념 및 Redis 기초 | `day59` |
| DAY 60 | Redis 활용 | `day60` |
| DAY 62 | EC2 서버 구축 및 Express API 배포 | `day62` |
| DAY 63 | S3를 활용한 프론트엔드 배포 | `day63` |
| DAY 64 | 도메인, HTTPS, Nginx 기초 | `day64` |
| DAY 65 | 통합 배포 및 AI 배포 체크리스트 점검 | `day65` |
