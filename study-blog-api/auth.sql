-- auth.sql — 회원가입 · 로그인을 위해 users에 비밀번호 해시 열 더하기 (DAY 55)
-- blog_users.sql(DAY 44) 다음에, SQL Editor에 붙여 넣고 모두 실행합니다.

USE study_blog;

-- 비밀번호 대신 bcrypt 해시(60자)만 저장 — 이미 있는 세 사람은 NULL
ALTER TABLE users ADD COLUMN password_hash VARCHAR(60);

SELECT id, email, name, password_hash FROM users;
