// routes/posts.ts — 글 라우터 : /posts로 시작하는 주소 (DAY53 — MySQL의 posts 표)
import express from 'express';
import { UniqueConstraintError, ForeignKeyConstraintError } from 'sequelize';
import { User, Post } from '../models.ts';

const router = express.Router();

// 요청 본문의 모양 — 보내는 쪽이 칸을 빠뜨릴 수 있어 모두 ?(없을 수 있음)
interface PostBody {
  slug?: string;
  title?: string;
  date?: string;
  summary?: string;
  user_id?: number;
}

// ① 글 목록 — GET /posts, 제목으로 거르기 — GET /posts?q=use
router.get('/', async (req, res) => {
  const q = req.query.q; // 글자가 아닐 수도 있음(?q=a&q=b면 배열)
  const posts = await Post.findAll({
    include: { model: User, attributes: ['name'] }, // 글쓴이 이름 — JOIN
    order: [['id', 'ASC']],
  });
  const found = typeof q === 'string' ? posts.filter((p) => p.title.includes(q)) : posts;
  res.json({ data: found });
});

// ② 글 하나 — GET /posts/use-state
router.get('/:slug', async (req, res) => {
  const post = await Post.findOne({
    where: { slug: req.params.slug },
    include: { model: User, attributes: ['name'] },
  });
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  res.json({ data: post });
});

// ③ 글 쓰기 — POST /posts (본문은 JSON, user_id는 글쓴이 번호)
router.post('/', async (req, res) => {
  const { slug, title, date, summary, user_id }: PostBody = req.body ?? {};
  if (!slug || !title || !date || !summary) {
    return res.status(400).json({
      error: { message: 'slug · title · date · summary가 필요합니다' },
    });
  }
  try {
    const maxId: number | null = await Post.max('id'); // 가장 큰 번호 — 글이 없으면 null
    const post = await Post.create({
      id: (maxId ?? 0) + 1, // 지운 글이 있어도 겹치지 않는 번호
      slug: slug,
      title: title,
      date: date,
      summary: summary,
      user_id: user_id,
    });
    res.status(201).json({ data: post });
  } catch (error) {
    // MySQL이 거절한 값 — 겹치는 slug(UNIQUE)는 409, 없는 글쓴이(외래키)는 400
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({ error: { message: '이미 있는 slug입니다' } });
    }
    if (error instanceof ForeignKeyConstraintError) {
      return res.status(400).json({ error: { message: '없는 사용자입니다' } });
    }
    throw error; // 그 밖의 오류는 오류 처리 미들웨어로 — 500
  }
});

// ④ 글 고치기 — PATCH /posts/context-api (보낸 칸만 바꿈)
router.patch('/:slug', async (req, res) => {
  const post = await Post.findOne({ where: { slug: req.params.slug } });
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  const { title, summary }: PostBody = req.body ?? {};
  if (title) post.title = title;
  if (summary) post.summary = summary;
  await post.save(); // 바뀐 칸만 UPDATE
  res.json({ data: post });
});

// ⑤ 글 지우기 — DELETE /posts/context-api (204는 본문 없이)
router.delete('/:slug', async (req, res) => {
  const count = await Post.destroy({ where: { slug: req.params.slug } }); // 지운 행 수
  if (count === 0) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  res.status(204).end();
});

export default router;
