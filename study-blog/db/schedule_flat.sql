-- schedule_flat.sql — 정규화하기 전 : 일정 관리 데이터를 표 하나에 모두 (DAY 47)
-- 가장 먼저 SQL Editor에 붙여 넣고 모두 실행합니다. 데이터베이스 schedule_app을 새로 만듭니다.

CREATE DATABASE schedule_app;
USE schedule_app;

-- 일정 하나가 한 줄 — 만든 사람의 이메일 · 이름과 참석자 이름까지 한 줄에
CREATE TABLE schedules_flat (
  id INT PRIMARY KEY,
  title VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  owner_email VARCHAR(100) NOT NULL,
  owner_name VARCHAR(20) NOT NULL,
  attendees VARCHAR(200)              -- 참석자 이름을 쉼표로 이어 적음
);

INSERT INTO schedules_flat (id, title, date, owner_email, owner_name, attendees) VALUES
  (1, '주간 회의', '2026-12-01', 'sky@example.com', '김하늘', '이바다,박별'),
  (2, 'React 스터디', '2026-12-02', 'sky@example.com', '김하늘', '이바다'),
  (3, '디자인 리뷰', '2026-12-03', 'sea@example.com', '이바다', '김하늘,박별');
