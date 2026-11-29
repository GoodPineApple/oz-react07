-- blog_users.sql — 글쓴이 표 users를 더하고 posts와 잇기 (DAY 44)
-- study_blog.sql(DAY 43) 다음에, SQL Editor에 붙여 넣고 모두 실행합니다.

USE study_blog;

-- 글쓴이 — 한 줄이 한 사람
CREATE TABLE users (
  id INT PRIMARY KEY,                  -- 기본키 : 사람마다 다른 번호
  email VARCHAR(100) NOT NULL UNIQUE,  -- 이메일은 겹치면 안 됨
  name VARCHAR(20) NOT NULL
);

INSERT INTO users (id, email, name) VALUES
  (1, 'sky@example.com', '김하늘'),
  (2, 'sea@example.com', '이바다'),
  (3, 'star@example.com', '박별');     -- 아직 글이 없는 사람

-- 글에 글쓴이 열을 더함 — 있는 표를 고치는 ALTER TABLE
ALTER TABLE posts ADD COLUMN user_id INT;

-- 글 셋에 글쓴이를 적음 — WHERE가 없으면 모든 행이 바뀜
UPDATE posts SET user_id = 1;
UPDATE posts SET user_id = 2 WHERE id = 3;

-- user_id가 users의 id를 가리키게 — 외래키
ALTER TABLE posts ADD FOREIGN KEY (user_id) REFERENCES users (id);
