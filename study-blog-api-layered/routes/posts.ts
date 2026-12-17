// routes/posts.ts — 글 라우터 : 주소마다 미들웨어와 controller 함수를 잇기만 함 (DAY58 계층 판)
import express from 'express';
import requireAuth from '../middlewares/auth.ts';
import upload from '../middlewares/upload.ts';
import * as posts from '../controllers/posts.ts';

const router = express.Router();

router.get('/', posts.list);                        // ① 글 목록 — GET /posts?q=use
router.get('/:slug', posts.detail);                 // ② 글 하나 — GET /posts/use-state
router.post('/', requireAuth, posts.create);        // ③ 글 쓰기 (로그인 필요)
router.patch('/:slug', requireAuth, posts.update);  // ④ 글 고치기 (내 글만)
router.delete('/:slug', requireAuth, posts.remove); // ⑤ 글 지우기 (내 글만)

// ⑥ 대표 그림 올리기 — 내 글인지 확인한 뒤에 파일을 받음
router.post(
  '/:slug/cover',
  requireAuth, // 토큰 확인 — 없거나 틀리면 401
  posts.loadMyPost, // 내 글 확인 — 없는 글 404, 남의 글 403
  upload.single('cover'), // cover 필드의 파일 하나를 uploads에 저장 — req.file
  posts.setCover,
);

export default router;
