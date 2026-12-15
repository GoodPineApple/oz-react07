// app.ts — 공부 노트 API : 미들웨어 · CORS · 라우터 · 오류 처리 · MySQL 연결 (DAY57)
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { sequelize } from './db.ts';
import { httpError, toHttpError } from './errors.ts';
import type { HttpError } from './errors.ts';
import postsRouter from './routes/posts.ts';
import usersRouter from './routes/users.ts';
import authRouter from './routes/auth.ts';

const app = express();
const PORT = Number(process.env.PORT || 8080);

// 응답 헤더에서 X-Powered-By: Express를 빼기
app.disable('x-powered-by');

// ① 요청 로그 — morgan의 dev 형식 : 메서드 · 주소 · 상태 코드 · 걸린 시간 · 응답 크기 (DAY57)
app.use(morgan('dev'));

// ② CORS — 공부 노트(http://localhost:3000)의 JavaScript만 응답을 읽게
app.use(cors({ origin: 'http://localhost:3000' }));

// ③ JSON 본문을 읽어 req.body에 — 10kb보다 크면 413
app.use(express.json({ limit: '10kb' }));

// ④ 서버 확인 — GET /
app.get('/', (req, res) => {
  res.json({ data: '공부 노트 API' });
});

// ⑤ /posts는 글, /users는 사용자, /auth는 회원가입 · 로그인 라우터로
//    /uploads는 올린 파일 — uploads 폴더의 파일을 그대로 보냄 (DAY56)
app.use('/posts', postsRouter);
app.use('/users', usersRouter);
app.use('/auth', authRouter);
app.use('/uploads', express.static('uploads'));

// ⑥ 위에서 아무도 응답하지 않은 요청 — 없는 주소 (오류를 던져 ⑦로)
app.use((req, res) => {
  throw httpError(404, '없는 주소입니다');
});

// ⑦ 오류 처리 — 실패 응답은 모두 여기서 { error: { message } }로 (DAY57)
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err); // 응답을 이미 보내기 시작했으면 Express에 맡김
  const error = toHttpError(err); // 패키지가 만든 오류는 상태 코드 · 한국어 메시지로
  const status = error.status || 500;
  if (status >= 500) console.error(err.stack); // 서버 쪽 오류만 스택을 터미널에
  if (error.headers) res.set(error.headers); // 오류에 담긴 헤더 — 401의 WWW-Authenticate
  const message = status < 500 ? error.message : '서버에서 오류가 났습니다';
  res.status(status).json({ error: { message } });
});

// ⑧ 데이터베이스에 연결되는지 확인한 뒤 요청 받기 — 실패하면 여기서 멈춤
await sequelize.authenticate();
console.log('데이터베이스에 연결했습니다');

app.listen(PORT, (error) => {
  if (error) throw error; // 포트를 이미 쓰는 중이면 여기서 멈춤
  console.log(`http://localhost:${PORT} 에서 요청을 기다립니다`);
});
