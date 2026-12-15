// routes/users.ts — 사용자 라우터 : /users로 시작하는 주소 (DAY55)
import express from 'express';
import { User, Post } from '../models.ts';

const router = express.Router();

// ① 사용자 목록 — GET /users (응답할 열만 고름 — password_hash는 빼기)
router.get('/', async (req, res) => {
  const users = await User.findAll({
    attributes: ['id', 'email', 'name'],
    order: [['id', 'ASC']],
  });
  res.json({ data: users });
});

// ② 사용자 한 명 — GET /users/1 (기본키로 찾기)
router.get('/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: ['id', 'email', 'name'],
  });
  if (!user) {
    return res.status(404).json({ error: { message: '사용자를 찾을 수 없습니다' } });
  }
  res.json({ data: user });
});

// ③ 사용자의 글 목록 — GET /users/1/posts (한 사람의 글 여럿 — 1 : N)
router.get('/:id/posts', async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    include: { model: Post, attributes: ['id', 'slug', 'title', 'date'] },
    order: [[Post, 'id', 'ASC']], // 함께 읽은 글의 차례
  });
  if (!user) {
    return res.status(404).json({ error: { message: '사용자를 찾을 수 없습니다' } });
  }
  res.json({ data: user.Posts });
});

export default router;
