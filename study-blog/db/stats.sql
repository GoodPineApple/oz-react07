-- stats.sql — 줄 세우고 묶어서 세는 통계 SQL (DAY 45)
-- TiDB Cloud SQL Editor에서 묶음(①~⑨)의 줄을 골라 실행합니다(통째로 실행해도 표는 바뀌지 않음).

USE study_blog;

-- ① ORDER BY — 글을 최근 날짜부터
SELECT id, slug, date FROM posts ORDER BY date DESC;

-- ② ORDER BY · LIMIT — 가장 최근의 조회 셋
SELECT id, post_id, viewed_at FROM post_views
ORDER BY viewed_at DESC LIMIT 3;

-- ③ 집계 함수 — 여러 행을 값 하나로
SELECT COUNT(*), SUM(seconds), AVG(seconds), MIN(seconds), MAX(seconds) FROM post_views;
SELECT COUNT(user_id), COUNT(DISTINCT user_id) FROM post_views;

-- ④ GROUP BY — 글마다 조회 수와 평균 머문 시간
SELECT post_id, COUNT(*) AS views, ROUND(AVG(seconds)) AS avg_sec
FROM post_views
GROUP BY post_id
ORDER BY post_id;

-- ⑤ JOIN한 뒤 묶기 — 글 주소와 함께, 많이 본 글부터
SELECT p.slug, COUNT(*) AS views
FROM post_views v
JOIN posts p ON v.post_id = p.id
GROUP BY p.id, p.slug
ORDER BY views DESC;

-- ⑥ 날마다 묶기 — 많이 본 날 셋
SELECT DATE(viewed_at) AS day, COUNT(*) AS views
FROM post_views
GROUP BY day
ORDER BY views DESC
LIMIT 3;

-- ⑦ HAVING — 묶은 뒤 고르기 : 조회가 250회를 넘는 글
SELECT post_id, COUNT(*) AS views
FROM post_views
GROUP BY post_id
HAVING COUNT(*) > 250
ORDER BY post_id;

-- ⑧ WHERE와 HAVING — 로그인한 조회만 세어 200회를 넘는 글
SELECT post_id, COUNT(*) AS views
FROM post_views
WHERE user_id IS NOT NULL
GROUP BY post_id
HAVING COUNT(*) > 200
ORDER BY post_id;

-- ⑨ 글쓴이마다 글 수 — 글이 없는 사람은 0
SELECT u.name, COUNT(p.id) AS posts
FROM users u
LEFT JOIN posts p ON p.user_id = u.id
GROUP BY u.id, u.name
ORDER BY u.id;
