# study-blog-web

공부 노트 API(study-blog-api)의 글을 받아 보여 주는 React 화면입니다(TypeScript — DAY 41과 같은 Vite react-ts 설정). Vite로 빌드한 dist를 GitHub Codespaces에서 미리 보고, S3 버킷에 올려 정적 웹 사이트로 엽니다. (DAY 63)

## 실행 방법

API 서버의 주소는 `.env.local`의 `VITE_API_URL`에 적습니다. `.env.example`을 복사해 만들고, 끝에 `/` 없이 적습니다.

```bash
npm install
cp .env.example .env.local
npm run build
npm run preview
```

- 내 컴퓨터에서 켠 API를 부를 때 — `VITE_API_URL=http://localhost:8080`
- GitHub Codespaces에서 켠 API를 부를 때 — `VITE_API_URL=https://이름-8080.app.github.dev`
- GitHub Codespaces에서 Nginx를 앞에 둔 API를 부를 때 — `VITE_API_URL=https://이름-80.app.github.dev` (DAY 64)
- EC2에 올린 API를 부를 때 — `VITE_API_URL=http://공인IP:8080`
- 도메인과 HTTPS를 붙인 API를 부를 때 — `VITE_API_URL=https://api.도메인` (DAY 64)
- 값은 `npm run build` 때 JS 파일에 들어갑니다. 값을 바꾸면 다시 빌드합니다.
- API 서버는 이 화면의 주소를 CORS에서 허락해야 응답을 읽을 수 있습니다(study-blog-api 11판의 `CORS_ORIGIN`).

## 주소

| 주소 | 페이지 | 받는 데이터 |
|---|---|---|
| `/` | PostsPage — 글 목록 | `GET /posts` |
| `/posts/use-state` | PostPage — 글 하나 | `GET /posts/use-state` |
| 그 밖 | NotFoundPage | — |

## 명령어

| 명령어 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버(http://localhost:5173) |
| `npm run build` | 타입 검사(`tsc -b`) 뒤 `dist` 폴더에 배포할 파일을 만듦 — 타입 오류가 있으면 만들지 않음 |
| `npm run typecheck` | 타입 검사만(`tsc -b`) |
| `npm run preview` | `dist`를 http://localhost:4173 에서 미리 봄 |
| `npm run lint` | Oxlint로 코드 검사 |
