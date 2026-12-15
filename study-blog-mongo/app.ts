// app.ts — 공부 노트 API : 미들웨어 · CORS · 글 라우터 · MongoDB 연결 (DAY54 — Mongoose)
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { env } from './env.ts';
import logger from './middlewares/logger.ts';
import postsRouter from './routes/posts.ts';

const app = express();
const PORT = Number(process.env.PORT || 8080);

// 응답 헤더에서 X-Powered-By: Express를 빼기
app.disable('x-powered-by');

// ① 요청 로그 — 모든 요청이 맨 먼저 지나감
app.use(logger);

// ② CORS — 공부 노트(http://localhost:3000)의 JavaScript만 응답을 읽게
app.use(cors({ origin: 'http://localhost:3000' }));

// ③ JSON 본문을 읽어 req.body에 — 10kb보다 크면 413
app.use(express.json({ limit: '10kb' }));

// ④ 서버 확인 — GET /
app.get('/', (req, res) => {
  res.json({ data: '공부 노트 API' });
});

// ⑤ /posts는 글 라우터로 — 댓글 주소 /posts/:slug/comments도 이 라우터에
app.use('/posts', postsRouter);

// ⑥ 위에서 아무도 응답하지 않은 요청 — 없는 주소
app.use((req, res) => {
  res.status(404).json({ error: { message: '없는 주소입니다' } });
});

// 오류의 모양 — express.json이 만든 오류는 status(400 · 413)를 가짐
interface HttpError extends Error {
  status?: number;
}

// ⑦ 오류 처리 — 매개변수 넷, 스택은 서버 터미널에만
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  const status = err.status || 500;
  const message = status < 500 ? err.message : '서버에서 오류가 났습니다';
  res.status(status).json({ error: { message } });
});

// ⑧ Atlas에 연결한 뒤 요청 받기 — 연결하지 못하면 여기서 멈춤
mongoose.set('debug', true); // Mongoose가 MongoDB에 보내는 명령을 터미널에 찍기
await mongoose.connect(env('MONGODB_URI'), { dbName: 'study_blog' });
console.log('데이터베이스에 연결했습니다');

app.listen(PORT, (error) => {
  if (error) throw error; // 포트를 이미 쓰는 중이면 여기서 멈춤
  console.log(`http://localhost:${PORT} 에서 요청을 기다립니다`);
});
