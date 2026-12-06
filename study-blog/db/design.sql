-- design.sql — 오늘 장표의 설계 확인 SQL (DAY 47)
-- schedule_flat.sql · schedule.sql을 넣은 뒤, SQL Editor에서 한 묶음씩 선택해 실행합니다.
-- 오류가 나는 줄(⑤ ⑥)은 무결성 제약이 거절한 것이라 오류가 맞습니다 — 그 줄은 한 줄씩 실행합니다.

USE schedule_app;

-- ① 정규화 전 — 이름을 한 줄만 고치면 같은 사람이 두 이름이 됨 (보고 나서 되돌림)
UPDATE schedules_flat SET owner_name = '하늘' WHERE id = 1;
SELECT id, owner_email, owner_name FROM schedules_flat;
UPDATE schedules_flat SET owner_name = '김하늘' WHERE id = 1;

-- ② 정규화 후 — 일정 · 만든 사람 · 참석자를 JOIN으로 이어 읽기
SELECT s.title, u.name AS owner, m.name AS member, sm.response
FROM schedules s
JOIN users u ON s.owner_id = u.id
JOIN schedule_members sm ON sm.schedule_id = s.id
JOIN users m ON sm.user_id = m.id
ORDER BY s.id, m.id;

-- ③ 이름은 users 한 줄만 고치면 모든 일정에 같은 이름 (보고 나서 되돌림)
UPDATE users SET name = '하늘' WHERE id = 1;
SELECT s.title, u.name AS owner FROM schedules s
JOIN users u ON s.owner_id = u.id ORDER BY s.id;
UPDATE users SET name = '김하늘' WHERE id = 1;

-- ④ 비정규화 — 목록에 보일 참석자 수를 일정 표에 함께 적어 둠
ALTER TABLE schedules ADD COLUMN member_count INT NOT NULL DEFAULT 0;
UPDATE schedules s
SET member_count = (SELECT COUNT(*) FROM schedule_members sm WHERE sm.schedule_id = s.id);
INSERT INTO schedule_members (schedule_id, user_id) VALUES (2, 3);  -- 참석자 수는 그대로
SELECT s.id, s.member_count, COUNT(*) AS real_count
FROM schedules s JOIN schedule_members sm ON sm.schedule_id = s.id
GROUP BY s.id ORDER BY s.id;

-- ⑤ 무결성 — 기본키 · UNIQUE · 외래키가 거절하는 값 (세 줄 모두 오류가 맞음)
INSERT INTO schedule_members (schedule_id, user_id) VALUES (1, 2);       -- 같은 사람을 두 번
INSERT INTO users (id, email, name) VALUES (4, 'sea@example.com', '바다');  -- 있는 이메일
INSERT INTO schedule_members (schedule_id, user_id) VALUES (2, 9);       -- 없는 회원

-- ⑥ 외래키가 지울 때 하는 일 — 기본은 거절(RESTRICT), CASCADE는 함께 지움
DELETE FROM users WHERE id = 2;                -- 다른 표가 가리키는 회원 → 오류가 맞음
SELECT COUNT(*) FROM schedule_members WHERE schedule_id = 3;
DELETE FROM schedules WHERE id = 3;            -- 참석 기록도 함께 지워짐
SELECT COUNT(*) FROM schedule_members WHERE schedule_id = 3;

-- ⑦ 일정과 참석자를 한 묶음으로 넣고, 묶음째 취소하기 (DAY 45) — 여섯 줄을 함께 선택해 실행
START TRANSACTION;
INSERT INTO schedules (id, owner_id, title, date, start_time, end_time)
  VALUES (10, 3, '점심 약속', '2026-12-05', '12:00', '13:00');
INSERT INTO schedule_members (schedule_id, user_id) VALUES (10, 1);
SELECT COUNT(*) FROM schedules WHERE id = 10;  -- 묶음 안에서는 1
ROLLBACK;                                      -- 묶음을 통째로 취소
SELECT COUNT(*) FROM schedules WHERE id = 10;  -- 0
