-- market.sql — 동네 중고거래 앱의 관계도를 옮긴 표 넷 (DAY 44)
-- 열은 관계에 필요한 것과, 표마다 두는 생성 · 수정 기록 넷만 적었습니다. 데이터는 넣지 않습니다.
-- TiDB Cloud SQL Editor : 붙여 넣고 모두 실행 / Supabase SQL Editor : 맨 위 두 줄을 빼고 실행

CREATE DATABASE market;
USE market;

-- 회원
CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(20) NOT NULL,
  town VARCHAR(20) NOT NULL,  -- 동네
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 생성일
  created_by INT,  -- 생성자 (가입은 비움)
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 수정일
  updated_by INT  -- 수정자
);

-- 상품 — 회원 한 명이 여럿을 올림 (1 : N)
CREATE TABLE products (
  id INT PRIMARY KEY,
  seller_id INT NOT NULL,  -- 판매자
  title VARCHAR(100) NOT NULL,
  price INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  FOREIGN KEY (seller_id) REFERENCES users (id)
);

-- 상품 사진 — 상품 하나에 여러 장 (1 : N)
CREATE TABLE product_photos (
  id INT PRIMARY KEY,
  product_id INT NOT NULL,
  url VARCHAR(200) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  FOREIGN KEY (product_id) REFERENCES products (id)
);

-- 찜 — 회원과 상품이 서로 여럿 (N : M), 가운데 표
CREATE TABLE likes (
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 찜한 때
  created_by INT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by INT,
  PRIMARY KEY (user_id, product_id),  -- 같은 상품을 두 번 찜하지 못함
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (product_id) REFERENCES products (id)
);
