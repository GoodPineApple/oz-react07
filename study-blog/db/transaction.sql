-- transaction.sql — 여러 SQL을 한 묶음으로 처리하는 트랜잭션 (DAY 45)
-- TiDB Cloud SQL Editor에서 묶음(①~⑤)마다 그 묶음의 줄을 모두 골라 한 번에 실행합니다(끝나면 표는 처음과 같음).

USE study_blog;

-- ① 3번 글을 지우는 네 줄을 한 묶음으로 — 끝에 ROLLBACK으로 되돌림
START TRANSACTION;
DELETE FROM post_views WHERE post_id = 3;
DELETE FROM sections WHERE post_id = 3;
DELETE FROM sources WHERE post_id = 3;
DELETE FROM posts WHERE id = 3;
SELECT id, slug FROM posts ORDER BY id;
ROLLBACK;
SELECT id, slug FROM posts ORDER BY id;

-- ② 중간에 오류가 나면 — 앞에서 지운 줄까지 ROLLBACK으로 되돌림
START TRANSACTION;
DELETE FROM post_views WHERE post_id = 3;
DELETE FROM posts WHERE id = 3;   -- 소제목이 남아 있어 외래키 때문에 거절됨
SELECT COUNT(*) FROM post_views WHERE post_id = 3;
ROLLBACK;
SELECT COUNT(*) FROM post_views WHERE post_id = 3;

-- ③ 4번 글과 소제목을 함께 넣고 확정 — COMMIT
START TRANSACTION;
INSERT INTO posts (id, slug, title, date, summary, user_id) VALUES
  (4, 'use-memo', 'useMemo — 계산 결과를 기억하는 훅', '2026-11-14',
   '의존 값이 그대로면 저장해 둔 계산 결과를 다시 씁니다.', 3);
INSERT INTO sections (post_id, heading, body) VALUES
  (4, '언제 쓰나', '목록을 거르거나 정렬하는 계산이 무거울 때 씁니다.');
COMMIT;
SELECT p.slug, s.heading FROM posts p JOIN sections s ON s.post_id = p.id WHERE p.id = 4;

-- ④ 같은 방법으로 4번 글을 지우고 확정 — 표를 처음으로
START TRANSACTION;
DELETE FROM sections WHERE post_id = 4;
DELETE FROM posts WHERE id = 4;
COMMIT;

-- ⑤ START TRANSACTION 없이 친 줄은 바로 저장 — ROLLBACK이 되돌리지 못함
INSERT INTO post_views (id, post_id, viewed_at, seconds) VALUES (1001, 1, '2026-11-15 09:00:00', 60);
ROLLBACK;
SELECT COUNT(*) FROM post_views;
DELETE FROM post_views WHERE id = 1001;
SELECT COUNT(*) FROM post_views;
