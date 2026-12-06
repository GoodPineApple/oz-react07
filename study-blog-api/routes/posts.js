// routes/posts.js — 글 라우터 : /posts로 시작하는 주소 (DAY51)
import express from 'express';
import { readFile } from 'node:fs/promises';

const router = express.Router();

// 서버를 켤 때 DAY 43의 posts.json을 한 번 읽어 배열로 — 메모리에만 있음
const posts = JSON.parse(await readFile('data/posts.json', 'utf8'));

// ① 글 목록 — GET /posts, 제목으로 거르기 — GET /posts?q=use
router.get('/', (req, res) => {
  const { q } = req.query;
  const found = q ? posts.filter((p) => p.title.includes(q)) : posts;
  res.json({ data: found });
});

// ② 글 하나 — GET /posts/use-state
router.get('/:slug', (req, res) => {
  const post = posts.find((p) => p.slug === req.params.slug);
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  res.json({ data: post });
});

// ③ 글 쓰기 — POST /posts (본문은 JSON)
router.post('/', (req, res) => {
  const { slug, title, date, summary } = req.body ?? {};
  if (!slug || !title) {
    return res.status(400).json({ error: { message: 'slug와 title이 필요합니다' } });
  }
  const post = {
    id: Math.max(0, ...posts.map((p) => p.id)) + 1, // 지운 글이 있어도 겹치지 않는 번호
    slug: slug,
    title: title,
    date: date,
    summary: summary,
    sections: [], // 소제목 · 참고 문서는 비워 둠
    sources: [],
  };
  posts.push(post);
  res.status(201).json({ data: post });
});

// ④ 글 고치기 — PATCH /posts/context-api (보낸 칸만 바꿈)
router.patch('/:slug', (req, res) => {
  const post = posts.find((p) => p.slug === req.params.slug);
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  const { title, summary } = req.body ?? {};
  if (title) post.title = title;
  if (summary) post.summary = summary;
  res.json({ data: post });
});

// ⑤ 글 지우기 — DELETE /posts/context-api (204는 본문 없이)
router.delete('/:slug', (req, res) => {
  const index = posts.findIndex((p) => p.slug === req.params.slug);
  if (index === -1) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  posts.splice(index, 1);
  res.status(204).end();
});

export default router;
