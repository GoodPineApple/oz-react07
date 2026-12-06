# 빵집 주문 서비스의 ERD (DAY 47)

shop.sql의 표 여섯을 Mermaid erDiagram으로 적은 것입니다.
GitHub의 README · 이슈에 아래 코드 블록을 그대로 붙여 넣으면 ERD 그림으로 보입니다.
표마다 있는 생성 · 수정 기록 열 넷(created_at · created_by · updated_at · updated_by)은 줄였고,
상태 기록 표(order_status_logs)에만 뜻이 있는 created_at · created_by를 적었습니다.

```mermaid
erDiagram
  users ||--o{ orders : "주문"
  orders ||--|{ order_items : "담음"
  products ||--o{ order_items : "담김"
  orders ||--|{ order_status_logs : "기록"
  users ||--o{ point_logs : "포인트"
  orders |o--o{ point_logs : "주문 적립"
  users {
    int id PK
    varchar email UK
    varchar name
  }
  products {
    int id PK
    varchar name
    int price "지금 가격"
    timestamp deleted_at "판매를 멈춘 때"
  }
  orders {
    int id PK
    int user_id FK
    varchar status "지금 상태"
    int total_price "주문할 때의 금액"
  }
  order_items {
    int order_id PK, FK
    int product_id PK, FK
    int quantity
    int unit_price "주문 당시 가격"
  }
  order_status_logs {
    int id PK
    int order_id FK
    varchar status
    timestamp created_at "바뀐 때"
    int created_by "바꾼 사람"
  }
  point_logs {
    int id PK
    int user_id FK
    int amount "적립은 플러스 사용은 마이너스"
    varchar reason
    int order_id FK "주문과 관계없으면 비움"
  }
```

선 끝 기호 — `||` 정확히 하나 · `|o` `o|` 없거나 하나 · `|{` `}|` 하나 이상 · `o{` `}o` 없거나 여럿.
