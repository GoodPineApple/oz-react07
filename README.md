# DAY 44 · MySQL 기본 개념과 데이터 조회

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day44 https://github.com/GoodPineApple/oz-react07.git day44
```

TiDB Cloud(tidbcloud.com)에 가입하면 Instance0이 생깁니다. Instance0 → 왼쪽 메뉴 SQL Editor를 엽니다(장표 16 · 17장). VS Code에서 `day44/study-blog/db` 의 파일을 열어 내용을 복사하고, SQL Editor에 붙여 넣어 모두 실행(⇧ + ⌘ + Enter, Windows는 Shift + Ctrl + Enter)합니다. 차례는 아래 표의 위에서부터입니다.

| 파일 | 하는 일 |
|---|---|
| `study_blog.sql` | DAY 43 그대로 — 데이터베이스 study_blog와 표 셋 · 글 셋 (처음 한 번만) |
| `blog_users.sql` | 글쓴이 표 users를 더하고 posts와 외래키로 잇기 (처음 한 번만 — 장표 34장) |
| `queries.sql` | 읽기 · 거르기 · 넣기 · 고치기 · 지우기 · 잇기 (장표 35 · 36장) |
| `market.sql` | 중고거래 앱의 관계도를 옮긴 표 넷 — 데이터 없이 표만 (장표 45장). Supabase SQL Editor에서는 맨 위 두 줄을 빼고 실행 |
| `posts.json` | DAY 43 그대로 |

## SQL Editor에서 볼 곳

- 모두 실행하면 아래 Query log에 문장마다 한 줄씩 생깁니다. 결과 칸에는 마지막 문장의 결과가 보이고, 다른 문장의 결과는 Query log에서 그 줄을 누르면 보입니다.
- 오류가 난 문장에서 실행이 멈춥니다. 그 아래 문장은 실행되지 않으므로, 고친 뒤 남은 줄을 골라 ⌘ + Enter(Windows는 Ctrl + Enter)로 이어서 실행합니다.
- 같은 덤프를 다시 실행하면 이미 있는 데이터베이스 · 표라 첫 줄에서 멈춥니다. 처음부터 다시 하려면 `DROP DATABASE study_blog;` 를 실행한 뒤 위 차례로 넣습니다(지우면 표와 행이 모두 사라짐).
