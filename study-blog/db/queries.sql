-- queries.sql — 읽고 · 넣고 · 고치고 · 지우고 · 잇기 (DAY 44)
-- blog_users.sql 다음에, SQL Editor에 붙여 넣고 모두 실행합니다.

USE study_blog;

-- ① 읽기 — SELECT 열 FROM 표
SELECT * FROM users;
SELECT id, title, user_id FROM posts;

-- ② 거르기 — WHERE 조건
SELECT id, title FROM posts WHERE user_id = 1;
SELECT id, title FROM posts WHERE title LIKE '%훅%';

-- ③ 넣기 — INSERT INTO 표 (열) VALUES (값)
INSERT INTO posts (id, slug, title, date, summary, user_id) VALUES
  (4, 'context-api', 'Context API — 함께 쓰는 값', '2026-11-14',
   'props 없이 여러 컴포넌트가 같은 값을 꺼내 씁니다.', 2);

-- ④ 고치기 — UPDATE 표 SET 열 = 값 WHERE 조건
UPDATE posts SET title = 'Context API — 전역 상태' WHERE id = 4;

-- ⑤ 지우기 — DELETE FROM 표 WHERE 조건
DELETE FROM posts WHERE id = 4;

-- ⑥ 잇기 — JOIN … ON 두 표를 잇는 조건, ORDER BY는 줄의 차례
SELECT p.id, u.name, p.title
FROM posts p
JOIN users u ON p.user_id = u.id
ORDER BY p.id;

-- ⑦ 글이 없는 사람까지 — LEFT JOIN
SELECT u.name, p.title
FROM users u
LEFT JOIN posts p ON p.user_id = u.id
ORDER BY u.id, p.id;
