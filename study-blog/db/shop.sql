-- shop.sql — 동네 빵집 주문의 표와 데이터 (DAY 47 셋째 섹션)
-- 주문 당시 가격 · 주문 상태 기록 · 포인트 내역 · 소프트 삭제를 담은 설계입니다.
-- 표마다 생성 · 수정 기록 열 넷(created_at · created_by · updated_at · updated_by)을 둡니다.
-- SQL Editor에 붙여 넣고 모두 실행합니다(새 데이터베이스 shop_app).

CREATE DATABASE shop_app;
USE shop_app;

-- 회원 — 일정 관리와 같은 회원 셋
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT
);

-- 상품 — 지금 파는 가격은 이 표에만, 판매를 멈추면 deleted_at에 그때 시각
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(30) NOT NULL,
  price INT NOT NULL,                           -- 원 단위 정수
  deleted_at TIMESTAMP NULL,                    -- 비어 있으면 판매 중 (소프트 삭제)
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT
);

-- 주문 — 지금 상태와, 주문할 때 정해진 금액
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT '접수',   -- 접수 · 준비 · 완료 · 취소
  total_price INT NOT NULL,                     -- 주문할 때의 금액
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,                               -- 주문한 회원
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- 주문 상품 — 주문과 상품의 N : M, 주문할 때의 가격을 함께 적음
CREATE TABLE order_items (
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price INT NOT NULL,                      -- 주문 당시 가격
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders (id),
  FOREIGN KEY (product_id) REFERENCES products (id)  -- 주문된 상품은 지울 수 없음
);

-- 주문 상태 기록 — 상태가 바뀔 때마다 한 줄씩 더함 (고치지 않음)
CREATE TABLE order_status_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  status VARCHAR(10) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 바뀐 때
  created_by INT,                               -- 바꾼 사람
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  FOREIGN KEY (order_id) REFERENCES orders (id)
);

-- 포인트 내역 — 적립은 +, 사용은 −, 잔액은 합계로 셈
CREATE TABLE point_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  amount INT NOT NULL,
  reason VARCHAR(20) NOT NULL,
  order_id INT,                                 -- 주문과 관계없는 줄은 비움
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (order_id) REFERENCES orders (id)
);

INSERT INTO users (id, email, name) VALUES
  (1, 'sky@example.com', '김하늘'),
  (2, 'sea@example.com', '이바다'),
  (3, 'star@example.com', '박별');

INSERT INTO products (id, name, price) VALUES
  (1, '소금빵', 3000),
  (2, '크루아상', 3500),
  (3, '우유 식빵', 4500);

-- 주문 둘 — 금액은 주문할 때의 가격으로 계산해 적음
INSERT INTO orders (id, user_id, status, total_price, created_at, created_by, updated_at) VALUES
  (1, 1, '완료', 9500, '2026-12-02 09:10:00', 1, '2026-12-02 09:30:00'),
  (2, 2, '준비', 7500, '2026-12-03 10:00:00', 2, '2026-12-03 10:05:00');

INSERT INTO order_items (order_id, product_id, quantity, unit_price, created_by) VALUES
  (1, 1, 2, 3000, 1), (1, 2, 1, 3500, 1),
  (2, 1, 1, 3000, 2), (2, 3, 1, 4500, 2);

-- 상태가 바뀐 차례 — 접수는 주문한 회원, 준비 · 완료는 가게가 바꿈(가게 계정이 없어 비움)
INSERT INTO order_status_logs (id, order_id, status, created_at, created_by, updated_at) VALUES
  (1, 1, '접수', '2026-12-02 09:10:00', 1, '2026-12-02 09:10:00'),
  (2, 1, '준비', '2026-12-02 09:15:00', NULL, '2026-12-02 09:15:00'),
  (3, 1, '완료', '2026-12-02 09:30:00', NULL, '2026-12-02 09:30:00'),
  (4, 2, '접수', '2026-12-03 10:00:00', 2, '2026-12-03 10:00:00'),
  (5, 2, '준비', '2026-12-03 10:05:00', NULL, '2026-12-03 10:05:00');

INSERT INTO point_logs (id, user_id, amount, reason, order_id, created_by) VALUES
  (1, 1, 1000, '가입 축하', NULL, NULL),
  (2, 2, 1000, '가입 축하', NULL, NULL),
  (3, 3, 1000, '가입 축하', NULL, NULL),
  (4, 1, 100, '주문 적립', 1, NULL),
  (5, 1, -500, '쿠폰 교환', NULL, 1),
  (6, 2, 100, '주문 적립', 2, NULL);
