// controllers/posts.ts — 글 controller : req에서 값을 꺼내 검사하고 service를 부른 뒤 응답 (DAY58 계층 판)
// 모델(데이터베이스)은 부르지 않음 — 규칙과 모델 호출은 services/posts.ts
import type { Request, Response, NextFunction } from 'express';
import type { PostModel } from '../models.ts';
import * as postService from '../services/posts.ts';
import { httpError } from '../errors.ts';

// 요청 본문의 모양 — 칸을 빠뜨릴 수 있어 모두 ?, 글쓴이(user_id)는 받지 않음
interface PostBody {
  slug?: string;
  title?: string;
  date?: string;
  summary?: string;
}

// 주소에 :slug가 있는 요청 — req.params.slug는 글자
type SlugRequest = Request<{ slug: string }>;

// Express의 req에 post 칸을 더함 — loadMyPost를 지난 요청에만 있어 ?
declare global {
  namespace Express {
    interface Request {
      post?: PostModel;
    }
  }
}

// ① 글 목록 — GET /posts?q=use (q가 글자일 때만 — ?q=a&q=b면 배열)
export async function list(req: Request, res: Response) {
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const posts = await postService.listPosts(q);
  res.json({ data: posts });
}

// ② 글 하나 — GET /posts/use-state
export async function detail(req: SlugRequest, res: Response) {
  const post = await postService.getPost(req.params.slug);
  res.json({ data: post });
}

// ③ 글 쓰기 — 빠진 칸은 400, 글쓴이는 토큰의 사람
export async function create(req: Request, res: Response) {
  const { slug, title, date, summary }: PostBody = req.body ?? {};
  if (!slug || !title || !date || !summary) {
    throw httpError(400, 'slug · title · date · summary가 필요합니다');
  }
  const input = { slug, title, date, summary };
  const post = await postService.createPost(input, req.user!.id);
  res.status(201).json({ data: post });
}

// ④ 글 고치기 — title · summary만 받음
export async function update(req: SlugRequest, res: Response) {
  const { title, summary }: PostBody = req.body ?? {};
  const post = await postService.updatePost(req.params.slug, req.user!.id, { title, summary });
  res.json({ data: post });
}

// ⑤ 글 지우기 — 204는 본문 없이
export async function remove(req: SlugRequest, res: Response) {
  await postService.deletePost(req.params.slug, req.user!.id);
  res.status(204).end();
}

// ⑥ 대표 그림 — 파일을 받기 전에 내 글을 찾아 req.post에 담고 다음으로
export async function loadMyPost(req: SlugRequest, res: Response, next: NextFunction) {
  req.post = await postService.findPostForCover(req.params.slug, req.user!.id);
  next();
}

// ⑥ 대표 그림 — upload.single이 저장한 파일의 이름으로 주소를 바꿈
export async function setCover(req: Request, res: Response) {
  if (!req.file) throw httpError(400, 'cover 필드에 그림 파일이 필요합니다');
  const post = await postService.setCover(req.post!, req.file.filename);
  res.json({ data: post });
}
