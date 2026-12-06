-- shop_design.sql — 셋째 섹션 실무 설계 패턴의 확인 SQL (DAY 47)
-- shop.sql 다음에 ①부터 한 묶음씩 선택해 실행합니다.
-- ④의 둘째 묶음과 ⑤의 첫 줄은 외래키가 거절해 오류가 나는 것이 맞습니다 — 그 묶음은 한 줄씩 실행합니다.

USE shop_app;

-- ① 주문 당시 가격 — 소금빵 가격을 올려도 지난 주문 금액은 그대로
UPDATE products SET price = 3500, updated_at = CURRENT_TIMESTAMP
WHERE id = 1;
SELECT oi.order_id, p.name, oi.quantity,
  oi.unit_price, p.price AS now_price
FROM order_items oi
JOIN products p ON oi.product_id = p.id
ORDER BY oi.order_id, p.id;
SELECT o.id, o.total_price,
  SUM(oi.unit_price * oi.quantity) AS by_unit_price,
  SUM(p.price * oi.quantity) AS by_now_price
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON oi.product_id = p.id
GROUP BY o.id
ORDER BY o.id;

-- ② 상태와 상태 기록 — 지금 상태는 고치고(UPDATE), 기록은 한 줄 더함(INSERT)
START TRANSACTION;
UPDATE orders SET status = '완료', updated_at = CURRENT_TIMESTAMP
WHERE id = 2;
INSERT INTO order_status_logs (id, order_id, status) VALUES (6, 2, '완료');
COMMIT;
SELECT o.id, o.status, l.status AS log_status, l.created_at
FROM orders o
JOIN order_status_logs l ON l.order_id = o.id
WHERE o.id = 2
ORDER BY l.id;

-- ③ 포인트 내역 — 적립과 사용을 한 줄씩 쌓고, 잔액은 합계로
SELECT id, amount, reason, order_id FROM point_logs
WHERE user_id = 1
ORDER BY id;
SELECT u.name, SUM(pl.amount) AS point
FROM users u
JOIN point_logs pl ON pl.user_id = u.id
GROUP BY u.id
ORDER BY u.id;

-- ④ 주문 만들기 — 주문 · 주문 상품 · 상태 기록 · 포인트 적립을 한 트랜잭션으로
START TRANSACTION;
INSERT INTO orders (id, user_id, total_price, created_by)
  VALUES (3, 3, 8000, 3);
INSERT INTO order_items (order_id, product_id, quantity, unit_price, created_by)
  VALUES (3, 1, 1, 3500, 3), (3, 3, 1, 4500, 3);
INSERT INTO order_status_logs (id, order_id, status, created_by)
  VALUES (7, 3, '접수', 3);
INSERT INTO point_logs (id, user_id, amount, reason, order_id)
  VALUES (7, 3, 100, '주문 적립', 3);
COMMIT;
SELECT o.id, o.status, o.total_price, COUNT(*) AS items
FROM orders o JOIN order_items oi ON oi.order_id = o.id
WHERE o.id = 3 GROUP BY o.id;
-- 중간에 실패하면 통째로 취소 — 없는 상품(9번)을 담은 4번 주문
START TRANSACTION;
INSERT INTO orders (id, user_id, total_price, created_by)
  VALUES (4, 3, 3000, 3);
INSERT INTO order_items (order_id, product_id, quantity, unit_price, created_by)
  VALUES (4, 9, 1, 3000, 3);
ROLLBACK;
SELECT COUNT(*) FROM orders WHERE id = 4;

-- ⑤ 소프트 삭제 — 주문된 상품은 지울 수 없으니, 판매를 멈춘 때를 적음
DELETE FROM products WHERE id = 2;
UPDATE products
SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
WHERE id = 2;
SELECT id, name, price FROM products
WHERE deleted_at IS NULL ORDER BY id;
SELECT oi.order_id, p.name, oi.unit_price, p.deleted_at
FROM order_items oi
JOIN products p ON oi.product_id = p.id
WHERE oi.order_id = 1
ORDER BY p.id;
