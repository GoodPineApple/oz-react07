// routes/posts.ts — 글 라우터 : /posts로 시작하는 주소 (DAY60 — 목록 · 글 하나 캐시와 캐시 무효화)
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { UniqueConstraintError, ForeignKeyConstraintError } from 'sequelize';
import type { InferAttributes } from 'sequelize';
import { User, Post } from '../models.ts';
import type { PostModel } from '../models.ts';
import requireAuth from '../middlewares/auth.ts';
import upload from '../middlewares/upload.ts';
import { httpError } from '../errors.ts';
import { redis } from '../redis.ts';

const router = express.Router();

// 글을 Redis에 두는 시간(초) — TTL
// 지나면 Redis가 저절로 지움
const CACHE_SECONDS = 60;
// 글 목록의 Redis 키 — 목록 전체를 하나로 (DAY60)
const LIST_KEY = 'study-blog:posts';

// 캐시 무효화 — 글을 쓰거나 고치거나 지운 뒤 그 글과 목록의 캐시를 지움 (DAY60)
async function clearPostCache(slug: string) {
  await redis.del([`study-blog:post:${slug}`, LIST_KEY]);
}

// 요청 본문의 모양 — 칸을 빠뜨릴 수 있어 모두 ?, 글쓴이(user_id)는 받지 않음
interface PostBody {
  slug?: string;
  title?: string;
  date?: string;
  summary?: string;
}

// ① 글 목록 — GET /posts, 제목으로 거르기 — GET /posts?q=use
//    목록 전체를 Redis에 두고, 검색어(q)는 꺼낸 목록에서 거름 (DAY60)
router.get('/', async (req, res) => {
  const q = req.query.q; // 글자가 아닐 수도 있음(?q=a&q=b면 배열)
  // 글의 칸만 가진 모양 — Redis에서 꺼낸 JSON은 모델이 아니라 이 모양
  let posts: InferAttributes<PostModel>[];
  const cached = await redis.get(LIST_KEY); // 없으면 null
  if (cached) {
    res.set('X-Cache', 'HIT'); // Redis에서 읽음 — MySQL에 묻지 않음
    posts = JSON.parse(cached);
  } else {
    posts = await Post.findAll({
      include: { model: User, attributes: ['name'] }, // 글쓴이 이름 — JOIN
      order: [['id', 'ASC']],
    });
    await redis.set(LIST_KEY, JSON.stringify(posts), {
      expiration: { type: 'EX', value: CACHE_SECONDS },
    });
    res.set('X-Cache', 'MISS'); // MySQL에서 읽고 Redis에 둠
  }
  const found = typeof q === 'string' ? posts.filter((p) => p.title.includes(q)) : posts;
  res.json({ data: found });
});

// ② 글 하나 — GET /posts/use-state (Redis에 있으면 Redis에서, 없으면 MySQL에서 읽고 Redis에 둠)
router.get('/:slug', async (req, res) => {
  const key = `study-blog:post:${req.params.slug}`; // Redis 키 — 글마다 하나
  const cached = await redis.get(key); // 없으면 null
  if (cached) {
    res.set('X-Cache', 'HIT'); // Redis에서 읽음 — MySQL에 묻지 않음
    return res.json({ data: JSON.parse(cached) });
  }
  const post = await Post.findOne({
    where: { slug: req.params.slug },
    include: { model: User, attributes: ['name'] },
  });
  if (!post) throw httpError(404, '글을 찾을 수 없습니다');
  // MySQL에서 읽은 글을 JSON 글자로 바꿔 Redis에 — CACHE_SECONDS 뒤 저절로 지워짐
  await redis.set(key, JSON.stringify(post), {
    expiration: { type: 'EX', value: CACHE_SECONDS },
  });
  res.set('X-Cache', 'MISS'); // MySQL에서 읽고 Redis에 둠
  res.json({ data: post });
});

// ③ 글 쓰기 — POST /posts (로그인 필요 — 글쓴이는 토큰의 사람)
router.post('/', requireAuth, async (req, res) => {
  const { slug, title, date, summary }: PostBody = req.body ?? {};
  if (!slug || !title || !date || !summary) {
    throw httpError(400, 'slug · title · date · summary가 필요합니다');
  }
  try {
    const maxId: number | null = await Post.max('id'); // 가장 큰 번호 — 글이 없으면 null
    const post = await Post.create({
      id: (maxId ?? 0) + 1, // 지운 글이 있어도 겹치지 않는 번호
      slug: slug,
      title: title,
      date: date,
      summary: summary,
      user_id: req.user!.id, // 본문의 user_id가 아니라 토큰으로 확인한 사람
    });
    await clearPostCache(slug); // 목록에 새 글이 보이게 (DAY60)
    res.status(201).json({ data: post });
  } catch (error) {
    // MySQL이 거절한 값 — 겹치는 slug(UNIQUE)는 409, 없는 글쓴이(외래키)는 400
    if (error instanceof UniqueConstraintError) {
      throw httpError(409, '이미 있는 slug입니다');
    }
    if (error instanceof ForeignKeyConstraintError) {
      throw httpError(400, '없는 사용자입니다');
    }
    throw error; // 그 밖의 오류는 그대로 — ⑦이 500
  }
});

// ④ 글 고치기 — PATCH /posts/context-api (로그인 필요 — 내 글만)
router.patch('/:slug', requireAuth, async (req, res) => {
  const post = await Post.findOne({ where: { slug: req.params.slug } });
  if (!post) throw httpError(404, '글을 찾을 수 없습니다');
  if (post.user_id !== req.user!.id) throw httpError(403, '내 글만 고칠 수 있습니다');
  const { title, summary }: PostBody = req.body ?? {};
  if (title) post.title = title;
  if (summary) post.summary = summary;
  await post.save(); // 바뀐 칸만 UPDATE
  await clearPostCache(req.params.slug); // 고친 글이 바로 보이게 (DAY60)
  res.json({ data: post });
});

// ⑤ 글 지우기 — DELETE /posts/context-api (로그인 필요 — 내 글만, 204는 본문 없이)
router.delete('/:slug', requireAuth, async (req, res) => {
  const post = await Post.findOne({ where: { slug: req.params.slug } });
  if (!post) throw httpError(404, '글을 찾을 수 없습니다');
  if (post.user_id !== req.user!.id) throw httpError(403, '내 글만 지울 수 있습니다');
  await post.destroy(); // 찾은 행을 DELETE
  await clearPostCache(req.params.slug); // 지운 글이 남아 보이지 않게 (DAY60)
  res.status(204).end();
});

// Express의 req에 post 칸을 더함 — findMyPost를 지난 요청에만 있어 ?
declare global {
  namespace Express {
    interface Request {
      post?: PostModel;
    }
  }
}

// 내 글 확인 — 글을 찾아 요청한 사람의 글이면 req.post에 담고 다음으로 (⑥에서 씀)
async function findMyPost(req: Request, res: Response, next: NextFunction) {
  const post = await Post.findOne({ where: { slug: req.params.slug } });
  if (!post) throw httpError(404, '글을 찾을 수 없습니다');
  if (post.user_id !== req.user!.id) {
    throw httpError(403, '내 글에만 그림을 올릴 수 있습니다');
  }
  req.post = post; // 뒤의 라우트 함수가 쓸 글
  next();
}

// ⑥ 대표 그림 올리기 — POST /posts/context-api/cover (로그인 필요 — 내 글만)
router.post(
  '/:slug/cover',
  requireAuth, // 토큰 · 세션 확인 — 없거나 틀리면 401
  findMyPost, // 내 글 확인 — 없는 글 404, 남의 글 403 (파일을 받기 전에)
  upload.single('cover'), // cover 필드의 파일 하나를 uploads에 저장 — req.file
  async (req, res) => {
    if (!req.file) throw httpError(400, 'cover 필드에 그림 파일이 필요합니다');
    const post = req.post!; // findMyPost가 담은 글 — 여기까지 왔으면 있음
    post.cover_url = `/uploads/${req.file.filename}`; // 그림을 받을 주소
    await post.save(); // 바뀐 칸만 UPDATE
    await clearPostCache(req.params.slug); // 바뀐 그림 주소가 바로 보이게 (DAY60)
    res.json({ data: post });
  },
);

export default router;
