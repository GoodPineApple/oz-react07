# DAY 46 · MongoDB 개요 및 CRUD

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day46 https://github.com/GoodPineApple/oz-react07.git day46
```

오늘 쓰는 것은 `day46/study-blog/db` 의 `crud.js` · `posts.json` 입니다(장표 7장). 앞 수업의 폴더도 함께 들어 있습니다.

## 파일

| 파일 | 쓰는 곳 |
|---|---|
| `posts.json` | DAY 43 그대로 — 공부 노트의 글 세 편(문서 셋). Data Explorer의 Insert Document(JSON)에 붙여 넣거나, crud.js ①처럼 insertMany로 넣습니다(장표 21 · 25장) |
| `crud.js` | 오늘의 완성 코드 ① ② — ① 글 세 편 넣기 · ② 넷째 글 넣기 · ③ 읽기 · ④ 조건으로 읽기 · ⑤ 고치기 · ⑥ 댓글을 글 안에 · ⑦ 댓글을 따로 · ⑧ 지우기(장표 25~29 · 32~36 · 40 · 41장). Compass의 MongoDB 셸에 한 묶음씩 붙여 넣습니다 |

## 오늘 쓰는 것 — MongoDB는 설치하지 않음

1. **Atlas 가입** — mongodb.com/cloud/atlas/register에서 이메일 · Google · GitHub 계정으로(장표 16장). Atlas가 조직과 프로젝트를 만들어 둡니다.
2. **무료 클러스터** — Project Overview → Create → Free(예전 이름 M0) → Provider · Region · Name(장표 그림은 AWS · Seoul · Cluster0) → Create(16장). Atlas는 무료 클러스터를 만들 수 있는 지역만 보여 줍니다. 한 프로젝트에 하나, 데이터 0.5 GB, MongoDB 8.0.
3. **접속 보안** — 이어서 뜨는 창에서 데이터베이스 사용자(Username · Password → Create Database User)와 IP(Add My Current IP Address)를 정합니다(17장). 데이터베이스 사용자는 Atlas에 로그인하는 계정과 다릅니다. 접속하는 곳(집 · 강의실)이 바뀌면 그곳의 IP를 다시 더합니다 — Security 아래 Database & Network Access → IP Access List.
4. **Connect → Compass** — 클러스터의 Connect → Compass → I have MongoDB Compass → 연결 문자열 복사(18 · 19장). `<db_password>` 자리에 데이터베이스 사용자의 비밀번호를 적고, 비밀번호에 `@ : / ? # [ ] $`가 있으면 % 꼴로 바꿉니다(@ → %40).
5. **Compass** — mongodb.com/try/download/compass에서 설치(macOS DMG · Windows exe/msi) → Add new connection → URI에 연결 문자열 → Connect → 오른쪽 위 `>_ Open MongoDB shell`(20장).

브라우저만으로 하려면 Atlas의 **Data Explorer**(사이드바 Database 아래)에서 데이터베이스 study_blog · 컬렉션 posts를 만들고, Insert Document → JSON에 posts.json을 붙여 넣고, Filter 칸에 조건을 넣어 Find합니다(21장). insertOne · updateOne 같은 명령은 Compass 셸에서 칩니다.

## 넣는 차례

Compass 셸에서 `crud.js`의 묶음을 하나씩 붙여 넣고 Enter를 칩니다(여러 줄은 Shift + Enter로 이어 쓰고 마지막에 Enter). 맨 위 `use study_blog`부터 칩니다 — 셸은 처음에 test 데이터베이스에 붙어 있습니다.

- ①은 처음 한 번만 넣습니다. 다시 넣으면 같은 글이 _id만 다른 문서로 또 생깁니다(_id를 직접 정하지 않았기 때문). Data Explorer로 글 세 편을 넣었으면 ①은 건너뜁니다.
- ②에서 넣은 넷째 글(context-api)은 ⑤에서 고치고 ⑧에서 지우므로, ⑧까지 마치면 posts에는 글 세 편(첫 글에는 ⑥의 comments 배열), comments에는 댓글 둘이 남습니다.
- 처음부터 다시 하려면 셸에서 `db.posts.drop()` · `db.comments.drop()`(컬렉션의 문서가 모두 사라짐) 뒤 ①부터 넣습니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `crud.js` | 5 | `use study_blog` — 쓸 데이터베이스, 처음 넣을 때 생김 (25장) |
| `crud.js` | 8~78 | ① `db.posts.insertMany([ … ])` — posts.json의 글 세 편 (25장) |
| `crud.js` | 81~88 | ② `db.posts.insertOne({ … })` — sections · sources 없이 tags를 가진 넷째 글 (12 · 26장) |
| `crud.js` | 91~93 | ③ `find()` · `findOne({ slug })` · `find({}, { title: 1, _id: 0 })` (27장) |
| `crud.js` | 96~100 | ④ `$gte` · `$in` · 한 필드에 두 조건(그리고) · `$or` · `"sections.heading"` (32~34장) |
| `crud.js` | 103~106 | ⑤ `updateOne(조건, { $set: { title: … } })` (28장) |
| `crud.js` | 109~112 | ⑥ `$push: { comments: { … } }` — 댓글을 글 문서 안에 (35장) |
| `crud.js` | 115~119 | ⑦ `db.comments.insertMany` · `find({ postId: 2 })` — 댓글을 따로 (36장) |
| `crud.js` | 122 · 123 | ⑧ `deleteOne({ slug: "context-api" })` · `countDocuments({})` (29장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| Compass가 클러스터에 접속하지 못함 | 지금 접속하는 곳의 IP가 Atlas의 IP 접근 목록에 없음 — Database & Network Access → IP Access List → Add IP Address(지금 IP) (장표 17장) |
| 연결 문자열을 읽지 못함 · 인증 실패 | `<db_password>`를 꺾쇠까지 비밀번호로 바꾸지 않았거나, 비밀번호의 특수 문자를 % 꼴로 바꾸지 않음 — @는 %40 (장표 19장) |
| `updateOne`이 「Update document requires atomic operators」로 거절됨 | 둘째 인자에 `$set` 없이 `{ title: "…" }`만 넘김 — `{ $set: { title: "…" } }` (장표 28장) |
| 넣은 글이 find에 보이지 않음 | 컬렉션 이름을 틀림(`db.post`) — insertOne은 없는 컬렉션을 새로 만들므로 오류가 나지 않음. Data Explorer의 컬렉션 목록에서 이름 확인 (장표 43장) |
| 같은 글이 둘씩 보임 | ①(또는 Data Explorer의 넣기)을 두 번 함 — 하나를 지우거나 컬렉션을 drop한 뒤 다시 |
| `use study_blog`를 빼고 넣었더니 test에 들어감 | 셸은 처음에 test 데이터베이스에 붙어 있음 — 맨 위 `use study_blog`부터 (장표 20장) |

## 오늘의 예제 — 수업용으로 지은 것

- 글 세 편은 DAY 42 공부 노트(study-blog)의 글 그대로(posts.json)이고, 넷째 글 「Context API — 함께 쓰는 값」(2026-11-14)은 DAY 44 queries.sql ③과 같은 글입니다(tags는 오늘 더함).
- 댓글의 이름(김하늘 · 이바다 · 박별)은 DAY 44 users의 사람이고, 댓글 글은 수업용으로 지은 것입니다.
- 장표 속 연결 문자열의 `myDatabaseUser` · `D1fficultP%40ssw0rd` · `cluster0.example.mongodb.net`은 MongoDB 문서(Connection Strings)에 실린 예입니다.
