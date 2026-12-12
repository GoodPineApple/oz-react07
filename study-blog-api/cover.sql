-- cover.sql — 글의 대표 그림 주소를 담을 열 더하기 (DAY 56)
-- auth.sql(DAY 55) 다음에, SQL Editor에 붙여 넣고 모두 실행합니다.

USE study_blog;

-- 그림 파일은 서버의 uploads 폴더에, 테이블에는 주소만 — 이미 있는 글은 NULL
ALTER TABLE posts ADD COLUMN cover_url VARCHAR(200);

SELECT id, slug, title, cover_url FROM posts;
