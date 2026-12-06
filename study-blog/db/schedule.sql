-- schedule.sql — 정규화한 일정 관리 표 셋과 무결성 제약 (DAY 47)
-- 표마다 생성 · 수정 기록 열 넷(created_at · created_by · updated_at · updated_by)을 둡니다.
-- schedule_flat.sql 다음에 SQL Editor에 붙여 넣고 모두 실행합니다(같은 데이터베이스 schedule_app).

USE schedule_app;

-- 회원 — 한 사람이 한 줄, 이메일 · 이름은 이 표에만 적음
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL UNIQUE,           -- 같은 이메일로 두 번 가입할 수 없음
  name VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 생성일
  created_by INT,                               -- 생성자 (가입은 비움)
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 수정일
  updated_by INT                                -- 수정자
);

-- 일정 — 만든 사람은 owner_id로 users를 가리킴 (회원 1 : N 일정)
CREATE TABLE schedules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  owner_id INT NOT NULL,
  title VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,                               -- 만든 사람
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  FOREIGN KEY (owner_id) REFERENCES users (id)  -- 일정이 있는 회원은 지울 수 없음
);

-- 참석 — 일정과 회원의 N : M을 잇는 연결 표 (초대와 응답 기록)
CREATE TABLE schedule_members (
  schedule_id INT NOT NULL,
  user_id INT NOT NULL,
  response VARCHAR(10) NOT NULL DEFAULT '대기',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 초대한 때
  created_by INT,                               -- 초대한 사람
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 고친 때
  updated_by INT,                               -- 고친 사람 (답한 회원)
  PRIMARY KEY (schedule_id, user_id),           -- 같은 사람을 두 번 초대할 수 없음
  FOREIGN KEY (schedule_id) REFERENCES schedules (id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

INSERT INTO users (id, email, name) VALUES
  (1, 'sky@example.com', '김하늘'),
  (2, 'sea@example.com', '이바다'),
  (3, 'star@example.com', '박별');

INSERT INTO schedules (id, owner_id, title, date, start_time, end_time, created_by) VALUES
  (1, 1, '주간 회의', '2026-12-01', '10:00', '11:00', 1),
  (2, 1, 'React 스터디', '2026-12-02', '19:00', '21:00', 1),
  (3, 2, '디자인 리뷰', '2026-12-03', '14:00', '15:00', 2);

-- 초대한 사람은 일정을 만든 회원(created_by), 참석 · 불참으로 답한 회원은 updated_by
INSERT INTO schedule_members (schedule_id, user_id, response, created_by, updated_by) VALUES
  (1, 2, '참석', 1, 2), (1, 3, '대기', 1, NULL),
  (2, 2, '참석', 1, 2),
  (3, 1, '참석', 2, 1), (3, 3, '불참', 2, 3);
