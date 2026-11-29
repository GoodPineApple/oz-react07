-- market_trade.sql — 중고거래 앱에 상품 상태 · 거래 · 채팅을 더한 표 (DAY 45)
-- market.sql(DAY 44) 다음에 실행합니다. 데이터는 넣지 않습니다.
-- TiDB Cloud SQL Editor : 붙여 넣고 모두 실행 / Supabase SQL Editor : 맨 위 USE 한 줄을 빼고 실행

USE market;

-- 상품의 상태 — 지우지 않고 바꿈 : 판매중 → 예약중 → 거래완료
ALTER TABLE products ADD COLUMN status VARCHAR(10) NOT NULL DEFAULT '판매중';

-- 거래 — 상품 하나에 거래 하나, 거래한 값을 그대로 남김 (거래한 때는 created_at)
CREATE TABLE trades (
  id INT PRIMARY KEY,
  product_id INT NOT NULL UNIQUE,
  buyer_id INT NOT NULL,  -- 산 사람
  price INT NOT NULL,  -- 거래한 값
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  FOREIGN KEY (product_id) REFERENCES products (id),
  FOREIGN KEY (buyer_id) REFERENCES users (id)
);

-- 채팅방 — 상품 하나에 사려는 사람마다 방 하나
CREATE TABLE chat_rooms (
  id INT PRIMARY KEY,
  product_id INT NOT NULL,
  buyer_id INT NOT NULL,  -- 사려는 사람
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  UNIQUE (product_id, buyer_id),
  FOREIGN KEY (product_id) REFERENCES products (id),
  FOREIGN KEY (buyer_id) REFERENCES users (id)
);

-- 메시지 — 방 하나에 여럿 (보낸 때는 created_at)
CREATE TABLE messages (
  id INT PRIMARY KEY,
  room_id INT NOT NULL,
  sender_id INT NOT NULL,  -- 보낸 사람
  body VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  FOREIGN KEY (room_id) REFERENCES chat_rooms (id),
  FOREIGN KEY (sender_id) REFERENCES users (id)
);

-- 방의 메시지를 시간 차례로 읽는 채팅 화면 — 찾는 열에 인덱스
CREATE INDEX idx_messages_room_time ON messages (room_id, created_at);

-- ── 화면과 단추의 SQL — 데이터가 생기면 주석을 풀어 실행 (번호는 예) ──
-- 상품마다 찜 수 — 열로 적어 두지 않고 셈
-- SELECT p.id, p.title, COUNT(l.user_id) AS like_count
-- FROM products p
-- LEFT JOIN likes l ON l.product_id = p.id
-- GROUP BY p.id, p.title;

-- 거래 완료 — 상품 상태와 거래 기록을 한 묶음으로
-- START TRANSACTION;
-- UPDATE products
-- SET status = '거래완료', updated_at = CURRENT_TIMESTAMP, updated_by = 1
-- WHERE id = 3;
-- INSERT INTO trades (id, product_id, buyer_id, price, created_by)
-- VALUES (1, 3, 2, 9000, 1);
-- COMMIT;
