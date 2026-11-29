# DAY 45 · 고급 SQL 및 최적화

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day45 https://github.com/GoodPineApple/oz-react07.git day45
```

TiDB Cloud의 Instance0 → SQL Editor(DAY 44)에서 `day45/study-blog/db` 의 파일을 씁니다. DAY 44를 건너뛰었으면 `study_blog.sql` → `blog_users.sql` 을 먼저 모두 실행합니다.

| 파일 | 하는 일 |
|---|---|
| `post_views.sql` | 글을 연 기록 post_views — 표와 기록 1,000줄 (처음 한 번만, 모두 실행 — 장표 35장) |
| `stats.sql` | 줄 세우고 묶어서 세기 — 묶음(①~⑨)마다 그 줄을 골라 실행 (장표 36장) |
| `index.sql` | 인덱스와 실행 계획 — ①~④를 차례로 골라 실행 (장표 22 · 23장) |
| `transaction.sql` | 한 묶음으로 처리하기 — 묶음(①~⑤)마다 그 줄을 모두 골라 실행 (장표 37장) |
| `market_trade.sql` | 중고거래 앱에 상품 상태 · 거래 · 채팅 표를 더함 — market.sql 다음에 모두 실행, 데이터 없이 표만 (장표 45장) |
| `study_blog.sql` · `blog_users.sql` · `queries.sql` · `posts.json` · `market.sql` | DAY 43 · 44 그대로 |

고른 줄만 실행은 ⌘ + Enter(Windows는 Ctrl + Enter)입니다. 결과는 Query log에서 그 줄을 누르면 보입니다(DAY 44 README).
