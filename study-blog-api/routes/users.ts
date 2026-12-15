// routes/users.ts — 사용자 라우터 : /users로 시작하는 주소 (DAY53 — MySQL의 users 표)
import express from 'express';
import { UniqueConstraintError } from 'sequelize';
import { User, Post } from '../models.ts';

const router = express.Router();

// 요청 본문의 모양 — 칸을 빠뜨릴 수 있어 모두 ?
interface UserBody {
  email?: string;
  name?: string;
}

// ① 사용자 목록 — GET /users
router.get('/', async (req, res) => {
  const users = await User.findAll({ order: [['id', 'ASC']] });
  res.json({ data: users });
});

// ② 사용자 한 명 — GET /users/1 (기본키로 찾기)
router.get('/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) {
    return res.status(404).json({ error: { message: '사용자를 찾을 수 없습니다' } });
  }
  res.json({ data: user });
});

// ③ 사용자 만들기 — POST /users (본문은 JSON)
router.post('/', async (req, res) => {
  const { email, name }: UserBody = req.body ?? {};
  if (!email || !name) {
    return res.status(400).json({ error: { message: 'email과 name이 필요합니다' } });
  }
  try {
    const maxId: number | null = await User.max('id'); // 가장 큰 번호 — 사용자가 없으면 null
    const user = await User.create({
      id: (maxId ?? 0) + 1,
      email: email,
      name: name,
    });
    res.status(201).json({ data: user });
  } catch (error) {
    // 겹치는 email — MySQL의 UNIQUE가 거절함
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({ error: { message: '이미 있는 email입니다' } });
    }
    throw error;
  }
});

// ④ 사용자의 글 목록 — GET /users/1/posts (한 사람의 글 여럿 — 1 : N)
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
