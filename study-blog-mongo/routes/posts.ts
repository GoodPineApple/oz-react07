// routes/posts.ts — 글 라우터 : /posts로 시작하는 주소 (DAY54 — MongoDB의 posts · comments)
import express from 'express';
import mongoose from 'mongoose';
import { User, Post, Comment } from '../models.ts';

const router = express.Router();

// 요청 본문의 모양 — 보내는 쪽이 칸을 빠뜨릴 수 있어 모두 ?(없을 수 있음)
interface PostBody {
  slug?: string;
  title?: string;
  date?: string;
  summary?: string;
  tags?: string[];
  author_email?: string;
}

interface CommentBody {
  name?: string;
  text?: string;
}

// 쿼리 스트링의 값 — q는 조건 문서에 담지 않고 받은 글에서 거름(①)
interface PostQuery {
  tag?: string;
  from?: string;
  to?: string;
  q?: string;
}

// MongoDB에 보낼 조건 문서의 모양 — posts 문서의 필드 이름으로
interface PostFilter {
  tags?: string;
  date?: { $gte?: string; $lte?: string };
}

// 조건 검색 — 쿼리 스트링에 온 값만 MongoDB에 보낼 조건 문서에 담음
export function postFilter({ tag, from, to }: PostQuery): PostFilter {
  const filter: PostFilter = {};
  if (tag) filter.tags = tag; // 배열 tags에 그 값이 있는 글
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from; // 이 날부터
    if (to) filter.date.$lte = to; // 이 날까지
  }
  return filter;
}

// ① 글 목록 — GET /posts, 조건 검색 — ?tag= · ?from= · ?to= · ?q=
router.get('/', async (req, res) => {
  const q = req.query.q; // 글자가 아닐 수도 있음(?q=a&q=b면 배열)
  const filter = postFilter(req.query); // { tags: 'Hook' } 같은 조건 문서
  const posts = await Post.find(filter, { sections: 0, sources: 0 }) // 목록에서 뺄 필드
    .sort({ date: 1 }) // 날짜 차례
    .populate('author', 'name'); // 글쓴이 문서에서 이름만
  const found = typeof q === 'string' ? posts.filter((p) => p.title.includes(q)) : posts;
  res.json({ data: found });
});

// ② 글 하나 — GET /posts/use-state
router.get('/:slug', async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug }).populate('author', 'name');
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  res.json({ data: post });
});

// ③ 글 쓰기 — POST /posts (본문은 JSON, author_email은 글쓴이의 email)
router.post('/', async (req, res) => {
  const { slug, title, date, summary, tags, author_email }: PostBody = req.body ?? {};
  if (!slug || !title || !date || !summary || !author_email) {
    return res.status(400).json({
      error: { message: 'slug · title · date · summary · author_email이 필요합니다' },
    });
  }
  // 글쓴이 확인 — MongoDB에는 외래키가 없어 users에서 먼저 찾음
  const author = await User.findOne({ email: author_email });
  if (!author) {
    return res.status(400).json({ error: { message: '없는 사용자입니다' } });
  }
  try {
    const post = await Post.create({
      slug: slug,
      title: title,
      date: date,
      summary: summary,
      tags: tags,
      author: author._id, // 글쓴이 문서의 _id
    });
    res.status(201).json({ data: post });
  } catch (error) {
    // 겹치는 slug — unique 인덱스 때문에 MongoDB가 거절함 (오류 코드 11000)
    // error는 unknown — MongoDB의 오류 클래스인지 instanceof로 확인
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      return res.status(409).json({ error: { message: '이미 있는 slug입니다' } });
    }
    throw error; // 그 밖의 오류는 오류 처리 미들웨어로 — 500
  }
});

// ④ 글 고치기 — PATCH /posts/context-api (보낸 칸만 바꿈)
router.patch('/:slug', async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug });
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  const { title, summary }: PostBody = req.body ?? {};
  if (title) post.title = title;
  if (summary) post.summary = summary;
  await post.save(); // 바뀐 필드만 $set으로 보냄
  res.json({ data: post });
});

// ⑤ 글 지우기 — DELETE /posts/context-api (댓글도 함께, 204는 본문 없이)
router.delete('/:slug', async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug });
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  await Comment.deleteMany({ post: post._id }); // 이 글의 댓글 — CASCADE가 없어 직접 지움
  await post.deleteOne();
  res.status(204).end();
});

// ⑥ 댓글 목록 — GET /posts/use-effect/comments (댓글은 comments 컬렉션에)
router.get('/:slug/comments', async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug });
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  const comments = await Comment.find({ post: post._id }).sort({ _id: 1 }); // 단 차례
  res.json({ data: comments });
});

// ⑦ 댓글 쓰기 — POST /posts/use-effect/comments (post에 글의 _id를 담음)
router.post('/:slug/comments', async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug });
  if (!post) {
    return res.status(404).json({ error: { message: '글을 찾을 수 없습니다' } });
  }
  const { name, text }: CommentBody = req.body ?? {};
  if (!name || !text) {
    return res.status(400).json({ error: { message: 'name과 text가 필요합니다' } });
  }
  const comment = await Comment.create({ post: post._id, name: name, text: text });
  res.status(201).json({ data: comment });
});

export default router;
