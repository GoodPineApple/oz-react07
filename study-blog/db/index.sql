-- index.sql — 인덱스 만들기와 실행 계획 보기 (DAY 45)
-- 줄을 골라 차례로 실행합니다(끝에 인덱스를 지워, 다시 해도 같음).
-- 실행 계획(EXPLAIN)의 모양은 DB마다 다릅니다 — TiDB는 TableFullScan · IndexRangeScan처럼,
-- MySQL은 EXPLAIN FORMAT=TREE로 보면 Table scan · index range scan처럼 적습니다.

USE study_blog;

-- ① viewed_at에 인덱스가 없을 때 — 11월 14일 하루치 세기와 그 실행 계획
SELECT COUNT(*) FROM post_views
WHERE viewed_at >= '2026-11-14' AND viewed_at < '2026-11-15';
EXPLAIN SELECT COUNT(*) FROM post_views
WHERE viewed_at >= '2026-11-14' AND viewed_at < '2026-11-15';

-- ② viewed_at에 인덱스를 만들고 같은 실행 계획을 다시
CREATE INDEX idx_viewed_at ON post_views (viewed_at);
EXPLAIN SELECT COUNT(*) FROM post_views
WHERE viewed_at >= '2026-11-14' AND viewed_at < '2026-11-15';

-- ③ 표에 있는 인덱스 보기 — 기본키 · 외래키의 인덱스는 저절로 생김
SHOW INDEX FROM post_views;

-- ④ 인덱스 지우기 — 다시 해 보려면
DROP INDEX idx_viewed_at ON post_views;
