# DAY 47 · 데이터베이스 설계 및 트랜잭션

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day47 https://github.com/GoodPineApple/oz-react07.git day47
```

오늘 쓰는 것은 `day47/study-blog/db` 의 일곱 파일 입니다(장표 7장). 앞 수업의 폴더도 함께 들어 있습니다.

## 파일

| 파일 | 쓰는 곳 |
|---|---|
| `schedule_flat.sql` | 정규화하기 전 — 데이터베이스 schedule_app을 새로 만들고, 일정 · 만든 사람 · 참석자를 표 하나(schedules_flat)에 모두 넣음(장표 17장). 가장 먼저 넣습니다 |
| `schedule.sql` | 오늘의 완성 코드 ① — 정규화한 표 셋 users · schedules · schedule_members와 무결성 제약(NOT NULL · UNIQUE · 복합 기본키 · 외래키 · ON DELETE CASCADE), 회원 셋 · 일정 셋 · 참석 기록 다섯(번호는 직접 적음, 장표 13 · 14 · 53장). schedule_flat.sql 다음에 실행합니다. 표마다 생성 · 수정 기록 열 넷(created_at · created_by · updated_at · updated_by — 11/30)을 둡니다 |
| `design.sql` | 오늘의 완성 코드 ② — ① 정규화 전의 문제 · ② JOIN · ③ 이름 한 줄 고치기 · ④ 비정규화 · ⑤ 기본키 · UNIQUE · 외래키가 거절하는 값 · ⑥ ON DELETE · ⑦ 트랜잭션(장표 17 · 19~22 · 56 · 57장 — ⑦은 장 없이 30장 노트에서 같은 모양이라고만 말함). SQL Editor에서 한 묶음씩 선택해 실행합니다 — ⑤ ⑥에는 오류가 맞는 줄이 있습니다 |
| `shop.sql` | 셋째 섹션의 완성 코드 — 동네 빵집 주문 : 새 데이터베이스 shop_app에 표 여섯 users · products · orders · order_items · order_status_logs · point_logs와 데이터(회원 셋 · 상품 셋 · 주문 둘 · 상태 기록 다섯 · 포인트 내역 여섯). 주문 당시 가격(order_items.unit_price) · 지금 상태와 상태 기록 · 포인트 내역 · 소프트 삭제(products.deleted_at), 표마다 생성 · 수정 기록 열 넷(장표 26 · 54장) |
| `shop_design.sql` | 셋째 섹션의 확인 SQL — ① 주문 당시 가격 · ② 상태와 상태 기록 · ③ 포인트 내역 · ④ 주문 만들기 트랜잭션 · ⑤ 소프트 삭제(장표 3 · 27~31 · 56 · 57장). shop.sql 다음에 한 묶음씩 — ④의 둘째 묶음과 ⑤의 첫 줄에는 오류가 맞는 줄이 있습니다 |
| `shop_erd.md` | shop.sql의 표 여섯을 Mermaid erDiagram으로 적은 것 — GitHub의 README · 이슈에 코드 블록을 붙여 넣으면 ERD 그림으로 보임(장표 3 · 32장) |
| `schedule_doc.js` | 오늘의 완성 코드 ③ — 같은 일정 관리를 MongoDB 문서로 : ① 회원 · ② 일정(참석은 배열에 담고, 회원은 번호로, 만든 사람 이름은 사본) · ③ 배열 안을 찾기 · ④ 번호로 찾기 · ⑤ $push · ⑥ 세션 트랜잭션(장표 36 · 39 · 55장). Compass의 MongoDB 셸에 한 묶음씩 붙여 넣습니다. 회원 · 일정 문서마다 createdAt · createdBy · updatedAt · updatedBy(11/30) |

## 실행하는 차례

DAY 44에 빌린 TiDB Cloud 인스턴스의 SQL Editor에서 합니다(장표 7장).

1. `schedule_flat.sql` 을 붙여 넣고 모두 실행 — ⇧ + ⌘ + Enter(Windows는 Shift + Ctrl + Enter).
2. `schedule.sql` 을 붙여 넣고 모두 실행.
3. `shop.sql` 을 붙여 넣고 모두 실행(새 데이터베이스 shop_app).
4. `design.sql` 을 붙여 넣고 ①~⑦을 한 묶음씩 선택해 실행 — ⌘ + Enter(Windows는 Ctrl + Enter). ⑤의 세 줄과 ⑥의 첫 줄은 무결성 제약이 거절해 오류가 나는 것이 맞습니다 — 그 줄은 한 줄씩 실행합니다. ⑦은 여섯 줄을 함께 선택합니다.
5. `shop_design.sql` 을 붙여 넣고 ①~⑤를 한 묶음씩 선택해 실행. ④의 둘째 묶음(없는 상품 9번을 담은 4번 주문)과 ⑤의 첫 줄(주문된 상품 DELETE)은 외래키가 거절해 오류가 나는 것이 맞습니다 — 그 묶음은 한 줄씩 실행하고, ④ 둘째 묶음은 오류 뒤에 ROLLBACK까지 실행해야 4번 주문이 남지 않습니다.

- `schedule_flat.sql` 은 첫 줄이 `CREATE DATABASE schedule_app;` 이라 다시 실행하면 「database exists」 오류(1007)가 납니다. `design.sql` ④는 표에 열을 더하므로(ALTER TABLE) 두 번 실행하면 이미 있는 열이라 오류가 나고, ⑥은 3번 일정을 지웁니다. 처음부터 다시 하려면 SQL Editor에서 `DROP DATABASE schedule_app;` 을 실행한 뒤 두 파일을 차례대로 다시 실행합니다.
- `shop.sql` 도 첫 줄이 `CREATE DATABASE shop_app;` 입니다. `shop_design.sql` ②는 6번 상태 기록을, ④는 3번 주문 · 7번 기록을 번호로 넣으므로 두 번 실행하면 ERROR 1062(같은 기본키)가 납니다. 처음부터 다시 하려면 `DROP DATABASE shop_app;` 뒤 `shop.sql` 부터 다시 실행합니다.
- `schedule_doc.js` 는 DAY 46처럼 Compass로 내 Atlas 클러스터에 접속해 `>_ Open MongoDB shell` 에 한 묶음씩 붙여 넣습니다. ① ②는 `_id` 를 정해 두었으므로 두 번 넣으면 첫 문서에서 E11000(같은 _id)으로 멈춥니다 — ③부터 이어 칩니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `schedule_flat.sql` | 8~15 | 표 하나에 owner_email · owner_name · attendees(쉼표로 이은 이름) — 정규화 전 (17장) |
| `schedule.sql` | 8~16 | `users` — 이메일 · 이름은 이 표에만, 이메일은 `NOT NULL UNIQUE` (21장) |
| `schedule.sql` | 19~31 | `schedules` — `owner_id` 외래키(회원 1 : N 일정) (14 · 53장) |
| `schedule.sql` | 34~45 | `schedule_members` — 일정과 회원의 N : M을 잇는 연결 표 : `PRIMARY KEY (schedule_id, user_id)`, `response … DEFAULT '대기'`, `ON DELETE CASCADE` (14 · 21 · 22장) |
| `design.sql` | 13~18 | ② JOIN 셋 — users를 u(만든 사람) · m(참석자)으로 두 번 (19장) |
| `design.sql` | 27~33 | ④ 비정규화 member_count — 참석자를 넣고 실제 수와 비교함 (20장) |
| `design.sql` | 35~44 | ⑤ 기본키 · UNIQUE · 외래키가 거절하는 값 · ⑥ ON DELETE (21 · 22장) |
| `design.sql` | 46~53 | ⑦ 일정과 참석 기록을 한 묶음으로 넣고 ROLLBACK — 장 없이 30장 노트에서 주문 트랜잭션과 같은 모양이라고만 말함 |
| `schedule_doc.js` | 18~38 | ② 일정 문서 — members 배열(담기) · userId(가리키기) · owner.name(사본) (36장) |
| `schedule_doc.js` | 52~65 | ⑥ startSession · startTransaction · commitTransaction · abortTransaction (39장) |
| `shop.sql` | 33~43 | `orders` — status(지금 상태, 기본 '접수') · total_price(주문할 때의 금액) (26 · 54장) |
| `shop.sql` | 46~58 | `order_items` — 주문과 상품의 N : M, `unit_price`(주문 당시 가격), 상품 외래키는 지울 때 거절 (27 · 54장) |
| `shop.sql` | 61~85 | `order_status_logs`(상태가 바뀔 때마다 한 줄) · `point_logs`(적립 + · 사용 −, 주문과 관계없으면 order_id를 비움) (28 · 29장) |
| `shop_design.sql` | 7~22 | ① 소금빵 가격을 올린 뒤 주문 금액 — unit_price로 센 합계는 그대로 9500 · 7500 (3 · 27장) |
| `shop_design.sql` | 24~44 | ② 상태는 UPDATE, 기록은 INSERT를 한 트랜잭션으로 · ③ 잔액은 내역의 합계 (28 · 29장) |
| `shop_design.sql` | 46~80 | ④ 주문 · 주문 상품 · 상태 기록 · 포인트 적립을 한 트랜잭션으로, 실패하면 ROLLBACK · ⑤ 소프트 삭제 (30 · 31장) |
| `shop_erd.md` | 8~53 | Mermaid erDiagram — 관계 여섯과 표 여섯 (32장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| 박별이 초대된 일정을 찾으려고 `attendees LIKE '%박별%'` | 칸 하나에 이름 여럿(1NF를 어김) — 연결 표 schedule_members로 한 명이 한 줄 (장표 18장) |
| 목록의 참석자 수가 실제 참석자와 다름 | 비정규화한 member_count를 참석자를 넣을 때 함께 고치지 않음 — INSERT와 UPDATE를 한 트랜잭션으로 (20 · 30장) |
| `ERROR 1062 … Duplicate entry '1-2' for key 'schedule_members.PRIMARY'` | 같은 사람을 같은 일정에 두 번 넣음 — 복합 기본키가 거절한 것 (21장) |
| `ERROR 1062 … Duplicate entry 'sea@example.com' for key 'users.email'` | 있는 이메일로 회원을 넣음 — UNIQUE가 거절한 것 (21장) |
| 없는 회원(9번)을 참석자로 넣다가 오류 | 외래키가 거절한 것 — MySQL의 글은 `ERROR 1452 … Cannot add or update a child row` (21장) |
| 다른 표가 가리키는 회원을 지우다가 오류 | 외래키의 기본 동작(RESTRICT) — MySQL의 글은 `ERROR 1451 … Cannot delete or update a parent row`. 그 회원의 일정 · 참석 기록부터 정리하거나, 지울 때의 동작을 설계에서 정함 (22장) |
| `CHECK (end_time > start_time)` 을 적었는데 거꾸로 된 일정이 들어감 | TiDB는 CHECK를 기본으로 검사하지 않음 — TiDB 문서 「The `CHECK` constraint feature is disabled by default.」 수업에서는 CHECK를 개념으로만 다룸 (21장 노트) |
| 회원을 지웠더니 참석 기록이 함께 사라짐 | 회원 외래키에도 ON DELETE CASCADE를 붙인 경우 — 함께 지울지(일정 → 참석 기록) 막을지(회원)를 먼저 정함 (58장) |
| 상품 가격을 올렸더니 지난 주문의 합계가 바뀜 | 주문 상품에 상품 번호만 두고 가격은 products.price로 셈 — 주문할 때의 가격을 order_items.unit_price에 함께 적음 (27장) |
| `shop_design.sql` ④ 둘째 묶음 뒤에도 4번 주문이 남음 | 외래키가 거절한 INSERT만 들어가지 않고 묶음은 열려 있음 — ROLLBACK을 실행해야 먼저 넣은 4번 주문까지 취소됨 (30장) |
| 주문된 상품을 지우다가 오류 | order_items가 가리키는 상품이라 외래키가 거절 — 지우지 않고 deleted_at에 판매를 멈춘 때를 적음(소프트 삭제) (31장) |

## 오늘의 예제 — 수업용으로 지은 것

- 회원 셋(김하늘 sky@example.com · 이바다 sea@example.com · 박별 star@example.com)은 DAY 44와 같은 수업용 값입니다.
- 일정 셋(주간 회의 · React 스터디 · 디자인 리뷰)과 날짜 · 시각, 참석 응답은 수업용으로 지은 값입니다. 날짜는 2026년 12월 1~5일입니다.
- 일정 관리라는 분야는 커리큘럼 강의 설명(「일정 관리 시스템과 프로젝트 관리 도구의 데이터 구조를 설계」)에서 골랐습니다.
