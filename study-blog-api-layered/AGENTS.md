# AGENTS.md — study-blog-api (공부 노트 API)

## 스택과 명령
- Node.js 26 · Express 5 · TypeScript · Sequelize 6 · MySQL(TiDB Cloud)
- 켜기 : npm start · 타입 검사 : npm run typecheck (오류 0이어야 끝)

## 계층 — routes → controllers → services → models 차례로만 부름
- routes/ : 주소 · 미들웨어 · controller 함수를 잇기만 함
- controllers/ : req에서 값을 꺼내 검사, service를 부르고 상태 코드와 { data }로 응답
- services/ : 규칙(내 글만 · 번호 · 겹치는 값)과 모델 호출 — req · res를 쓰지 않음
- models.ts : 테이블과 같은 모양의 모델 — 모델은 services/에서만 부름
- 글 기능(posts)만 이 계층으로 나눔 — users · auth는 아직 routes/에 있음

## 지킬 것
- 실패는 throw httpError(상태, 메시지) — 응답은 app.ts의 ⑦ 한 곳
- 주소 · 상태 코드 · 응답 본문은 openapi.json과 같게 — 바꾸면 명세도 함께
- 설정 값은 env.ts의 env()로 — .env는 읽지도 고치지도 않음
- 새 패키지는 먼저 묻고 설치

## 끝났다고 하기 전에
1. npm run typecheck 결과
2. 바꾼 기능의 정상 · 실패 요청을 curl로 보낸 상태 코드와 본문
3. 바꾼 파일 목록과 세 줄 요약
