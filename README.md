# DAY 52 · ORM

수업 시작 전에 `oz-react` 폴더의 터미널에서 칩니다.

```bash
git clone -b day52 https://github.com/GoodPineApple/oz-react07.git day52
```

오늘 쓰는 것은 `day52/sequelize-blog` · `day52/mongoose-blog` 입니다(장표 8장).

## 폴더

| 폴더 · 파일 | 쓰는 곳 |
|---|---|
| `sequelize-blog/` | MySQL — DAY 44에 TiDB Cloud에 만든 study_blog(users · posts)를 모델 User · Post로. `env.ts`(.env의 값 꺼내기 — 17장) · `db.ts`(연결 — `.env`의 DB_SSL이 true면 TLS, 17장) · `models.ts`(모델의 타입 · 정의 · 관계 — 19~23장) · `raw.ts`(ORM 없이 SQL 글자로 — 11장) · `sync.ts`(연결 확인 · 표 맞추기 — 22장) · `crud.ts`(읽기 · 넣기 · 고치기 · 지우기 · 잇기 — 26~30장) · `blocked.ts`(모델과 MySQL이 막는 값 — 32 · 33장) · `tsconfig.json`(tsc가 검사할 때 쓰는 설정 — 9장) |
| `mongoose-blog/` | MongoDB Atlas — DAY 46에 넣은 posts를 모델 Post로. `env.ts` · `models.ts`(interface · 스키마 · 모델 User · Post — 37장) · `validate.ts`(Atlas 없이 도는 모델 · 검사 — 38장) · `crud.ts`(넣기 · 읽기 · 고치기 · 지우기 · populate — 36 · 39 · 40장) · `tsconfig.json` |

`node_modules`와 `.env`는 들어 있지 않습니다.

## 준비

1. **TiDB Cloud** — DAY 44에 빌린 TiDB Cloud Starter 인스턴스에서 DAY 43 `study_blog.sql` → DAY 44 `blog_users.sql`을 SQL Editor로 실행해 두어야 합니다(users 셋 · posts 셋, posts.user_id 외래키). 인스턴스의 Connect 창에서 주소 · 사용자(접두사가 붙은 이름) · 비밀번호(Generate Password)를 얻습니다.
2. **Atlas** — DAY 46에 만든 무료 클러스터와 데이터베이스 사용자, 지금 접속하는 곳의 IP가 IP 접근 목록에 있어야 합니다. 글 세 편은 DAY 46 `crud.js` ①로 study_blog의 posts에 넣어 둡니다.
3. **폴더마다 한 번** — `npm install`(dependencies와 함께 devDependencies의 typescript · @types/node도 받음), 그다음 `.env.example`을 `.env`로 복사해 값을 적습니다(Windows cmd는 `copy .env.example .env`).
   - `sequelize-blog/.env` — `DB_HOST` · `DB_USER` · `DB_PASSWORD`의 `{ }` 자리에 Connect 창의 값(`DB_PORT=4000` · `DB_NAME=study_blog` · `DB_SSL=true`는 그대로). 내 컴퓨터에 MySQL을 설치했다면 `.env.example` 맨 아래 주석의 값(127.0.0.1 · 3306 · root · `DB_SSL=false`)으로 같은 코드가 붙습니다.
   - `mongoose-blog/.env` — `MONGODB_URI`에 Atlas의 연결 문자열(DAY 46 19장 — `<db_password>` 자리에 비밀번호, 특수 문자는 % 꼴로).
4. **Node.js** — DAY 27에 설치한 Node.js 26(LTS)이 .ts 파일을 바로 실행합니다(타입 표시를 지우고 돌림 — 빌드 없음).

## 돌리는 차례

| 폴더 | 명령 | 하는 일 |
|---|---|---|
| 두 폴더 | `npm run typecheck` | tsc로 타입만 검사 — 아무 오류도 찍히지 않으면 통과(noEmit이라 .js를 만들지 않음). 코드를 고친 뒤 먼저 돌림 |
| sequelize-blog | `npm run raw` | mysql2로 SQL 글자를 보내 user_id 1의 글 둘 |
| sequelize-blog | `npm run sync` | `SELECT 1+1 AS result`로 연결 확인 → 「연결됨」 → 표가 있는지 보고 그대로 → 「모델과 표 맞춤」 |
| sequelize-blog | `npm run crud` | ①~⑦ — 메서드마다 Sequelize가 만든 SQL(Executing 줄)과 결과. ⑥ · ⑦은 `order`로 ORDER BY를 붙여 줄의 차례가 정해짐. ③에서 넣은 넷째 글을 ⑤에서 지우므로 다시 돌려도 같음 |
| sequelize-blog | `npm run blocked` | ① title 빠짐 → SequelizeValidationError(SQL 없음), ② slug 겹침 → SequelizeUniqueConstraintError(1062) |
| mongoose-blog | `npm run validate` | Atlas 없이 — 컬렉션 이름(users · posts), _id가 붙은 문서, ValidationError |
| mongoose-blog | `npm run crud` | 내 Atlas 클러스터에서 ①~⑤ — ① 넣은 글의 _id, ② 제목 넷 · 2026-10-01, ③ 1 1, ④ 1, ⑤ 김하늘 |

npm run이 앞에 찍는 두 줄(「> crud」 「> node --env-file=.env crud.ts」) 뒤에 위의 결과가 이어집니다.

## 완성 코드에서 볼 곳

| 파일 | 줄 | 볼 것 (장표) |
|---|---|---|
| `sequelize-blog/tsconfig.json` | 전체 | `strict` · `noEmit` · `allowImportingTsExtensions` · `erasableSyntaxOnly` · `verbatimModuleSyntax` · `types: ["node"]` — 줄마다 주석 (9장) |
| `sequelize-blog/env.ts` | 4~10 | `env(name)` — process.env의 값(string \| undefined)을 string으로, 없으면 이름을 알려 주고 멈춤 (17장) |
| `sequelize-blog/db.ts` | 5~20 | `new Sequelize(env('DB_NAME'), env('DB_USER'), env('DB_PASSWORD'), { host, port, dialect: 'mysql', dialectOptions })` — `ssl`은 `DB_SSL`이 'true'일 때만 `{ minVersion: 'TLSv1.2', rejectUnauthorized: true }` (17장) |
| `sequelize-blog/.env.example` | 전체 | TiDB Cloud의 값 이름(포트 4000 · `{prefix}.root` · `DB_SSL=true`)과 맨 아래 주석의 로컬 값 (18장) |
| `sequelize-blog/models.ts` | 9~32 | `interface UserModel` · `interface PostModel extends Model<InferAttributes<…>, InferCreationAttributes<…>>` — 칸의 타입, 외래키 `user_id: number \| null`, include로 함께 읽은 모델은 `NonAttribute` (19장) |
| `sequelize-blog/models.ts` | 34~49 | `sequelize.define<PostModel>` — id(primaryKey) · 열의 타입 · allowNull · unique, tableName · timestamps: false, `user_id`는 `allowNull: true` (20 · 23장) |
| `sequelize-blog/models.ts` | 52 · 53 | `User.hasMany(Post, { foreignKey: 'user_id' })` · `Post.belongsTo(User, …)` (21장) |
| `sequelize-blog/sync.ts` | 5 · 8 | `authenticate()` · `sync()` (22장) |
| `sequelize-blog/crud.ts` | 6~15 | ① `User.findAll()` · ② `findAll({ attributes, where })` (26장) |
| `sequelize-blog/crud.ts` | 17~23 | ③ `Post.create({ … })` — 칸 이름 · 값의 타입이 틀리면 tsc가 알려 줌 (27 · 31장) |
| `sequelize-blog/crud.ts` | 25~34 | ④ `Post.update(값, { where })` · ⑤ `Post.destroy({ where })` (28장) |
| `sequelize-blog/crud.ts` | 36~50 | ⑥ `include: { model: User }` · ⑦ `include: { model: Post }`, 둘 다 `order: [['id', 'ASC']]` — 함께 읽은 모델은 `p.User?.name` · `u.Posts?.length` (29 · 30장) |
| `sequelize-blog/blocked.ts` | 6~26 | ① `// @ts-expect-error`를 적고 title을 뺀 글(allowNull이 막음) ② slug가 겹치는 글(UNIQUE가 막음) — catch에서 `instanceof`로 오류 종류를 확인 (32 · 33장) |
| `mongoose-blog/models.ts` | 5~23 | `interface IUser` · `interface IPost` — 문서의 모양, `author?: mongoose.Types.ObjectId` (37장) |
| `mongoose-blog/models.ts` | 25~45 | `new mongoose.Schema<IPost>({ … })` · `author: { …ObjectId, ref: 'User' }` · `mongoose.model<IPost>` (37장) |
| `mongoose-blog/crud.ts` | 8 | `mongoose.connect(env('MONGODB_URI'), { dbName: 'study_blog' })` (36장) |
| `mongoose-blog/crud.ts` | 10~31 | ① create · ② find · findOne(못 찾으면 null — `first?.date`) · ③ updateOne · ④ deleteOne (39장) |
| `mongoose-blog/crud.ts` | 33~39 | ⑤ `populate<{ author: IUser }>('author', 'name')` (40장) |

## 자주 하는 실수

| 보이는 것 | 까닭 · 고치기 |
|---|---|
| `npm run sync`가 연결에서 멈춤(TiDB Cloud) | `.env`를 Connect 창과 비교함 — `DB_PORT=4000`(3306이 아님) · `DB_USER` 앞의 접두사 · `DB_SSL=true`(TLS 필수) · Generate Password로 만든 비밀번호 · 허용된 IP (장표 18 · 55장) |
| `Access denied for user 'root'@'localhost' (using password: YES)` | 내 컴퓨터의 MySQL에 붙을 때 `.env`의 DB_PASSWORD가 root 비밀번호와 다름 (장표 55장 노트) |
| `Unknown database 'study_blog'` | DAY 43 · 44의 SQL 파일을 실행하지 않은 데이터베이스 — study_blog.sql → blog_users.sql 차례로 실행 |
| `self-signed certificate in certificate chain` | 내 컴퓨터의 MySQL에 `DB_SSL=true`로 붙음 — 로컬은 `DB_SSL=false` (장표 18장) |
| `Error: .env에서 MONGODB_URI 값을 찾지 못함` | `node crud.ts`처럼 --env-file 없이 돌렸거나 `.env`에 그 이름이 없음 — `npm run crud`로, 이름은 `.env.example`과 같게 (장표 17 · 55장) |
| `node: .env: not found` | `.env` 파일을 만들지 않음 — `.env.example`을 `.env`로 복사 (장표 8장) |
| `Could not connect to any servers in your MongoDB Atlas cluster. …` | 지금 IP가 Atlas의 IP 접근 목록에 없음 — DAY 46 17장처럼 지금 IP를 더하기 (장표 55장) |
| ``Operation `posts.find()` buffering timed out after 10000ms`` | 연결하지 않은 채(또는 연결이 끝나기 전에 실패해) 모델을 씀 — connect 줄과 연결 문자열 확인 |
| `User is not associated to Post!` | 관계(hasMany · belongsTo)를 적지 않은 모델로 include (장표 21 · 55장) |
| `error TS2561: Object literal may only specify known properties, but 'titel' does not exist …` · `error TS2322: Type 'string' is not assignable to type 'number'.` | create에 준 칸 이름 · 값의 타입이 모델의 interface와 다름 — tsc가 실행 전에 알려 준 줄을 고침 (장표 31장) |
| `error TS2345: Argument of type 'string \| undefined' is not assignable to parameter of type 'string'.` | `process.env.DB_NAME`을 바로 넘김 — `env('DB_NAME')`으로 꺼냄 (장표 17장) |
| `error TS18046: 'error' is of type 'unknown'.` | catch의 error를 확인 없이 씀 — `instanceof`로 오류 종류를 확인한 뒤 씀 (장표 32장) |
| `error TS2835: Relative import paths need explicit file extensions …` · `ERR_MODULE_NOT_FOUND` | import에 확장자를 빠뜨림 — tsc는 `'./env.js'`를 권하지만, 이 폴더는 node가 .ts를 그대로 돌리므로 `'./env.ts'`처럼 .ts까지 적음 (장표 9장) |
| `SyntaxError: The requested module 'sequelize' does not provide an export named 'InferAttributes'` | 타입을 `import type` 없이 가져옴 — 타입은 `import type { … }`로 (tsc는 TS1484로 먼저 알려 줌, 장표 9 · 19장) |
| `npm install` 뒤 「2 moderate severity vulnerabilities」 | sequelize 6.37.8이 쓰는 uuid 8.3.2 때문 — `npm audit fix --force`는 sequelize 3.30.0으로 바꾸므로 치지 않음 (장표 8장) |
| Mongoose에서 넣은 글이 Atlas의 test에 보임 | connect에 dbName을 빼고 연결 문자열 끝에도 데이터베이스 이름이 없음 — `{ dbName: 'study_blog' }` (장표 36장) |

## 오늘의 예제 — 수업용으로 지은 것

- users의 김하늘 · 이바다 · 박별과 이메일, posts의 글 세 편은 DAY 44 blog_users.sql · DAY 43 study_blog.sql 그대로입니다. 넷째 글 「Context API — 함께 쓰는 값」(2026-11-14)은 DAY 44 queries.sql ③ · DAY 46 crud.js ②와 같은 글입니다.
- blocked.ts의 「제목 없음」 · 「주소가 겹치는 글」, validate.ts의 「slug도 title도 없는 글」은 오류를 보이려고 지은 값입니다. 장표 31장의 `titel` · `user_id: '2'`는 crud.ts ③을 일부러 틀려 본 값입니다(받은 crud.ts는 바른 판).
- `mongoose-blog/.env.example`의 `cluster0.example.mongodb.net`은 MongoDB 문서(Connection Strings)의 예 주소입니다. `sequelize-blog/.env.example`의 `{host}` · `{prefix}.root` · `{password}`는 TiDB 문서(Connect to TiDB with Sequelize)의 자리 표시를 따른 것이고, 실제 값은 저마다의 Connect 창에 있습니다.
