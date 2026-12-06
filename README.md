# DAY 43 · 데이터베이스 개요

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day43 https://github.com/GoodPineApple/oz-react07.git day43
```

VS Code에서 `day43/study-blog` 폴더를 엽니다. 오늘은 파일을 읽기만 합니다. 데이터베이스에 넣어 보는 일은 DAY 44에 TiDB Cloud에서 합니다.

## 들어 있는 것

- `study-blog/` — DAY 42의 공부 노트(Next.js + TypeScript) 그대로입니다. 글 셋은 `lib/posts.ts` 의 배열에 있습니다.
- `study-blog/db/study_blog.sql` — 같은 글 셋을 MySQL 표 셋(posts · sections · sources)에 담는 SQL입니다. 데이터베이스 study_blog를 만들고 표를 만든 뒤 글 셋 · 소제목 여섯 · 참고 문서 셋을 넣습니다(장표 21장).
- `study-blog/db/posts.json` — 같은 글 셋을 MongoDB의 문서 모양으로 쓴 것입니다(장표 20 · 21장).

앱의 글(`lib/posts.ts`)과 데이터베이스에 넣을 글(`db/`)이 같은 프로젝트 안에 있어, 같은 데이터가 코드 · 표 · 문서에서 어떤 모양인지 비교할 수 있습니다.
