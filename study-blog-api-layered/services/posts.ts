// services/posts.ts — 글 service : 규칙(내 글만 · 번호 · 겹치는 slug)과 모델 호출 (DAY58 계층 판)
// req · res를 쓰지 않음 — 실패는 httpError를 던지고 app.ts의 ⑦이 응답
import { UniqueConstraintError, ForeignKeyConstraintError } from 'sequelize';
import { User, Post } from '../models.ts';
import type { PostModel } from '../models.ts';
import { httpError } from '../errors.ts';

// 새 글의 칸 — controller가 빠진 칸을 확인한 뒤라 모두 string
export interface NewPost {
  slug: string;
  title: string;
  date: string;
  summary: string;
}

// 고칠 칸 — 온 칸만 바꿈
export interface PostChanges {
  title?: string;
  summary?: string;
}

// ① 글 목록 — 글쓴이 이름과 함께, q가 있으면 제목으로 거름
export async function listPosts(q?: string) {
  const posts = await Post.findAll({
    include: { model: User, attributes: ['name'] }, // 글쓴이 이름 — JOIN
    order: [['id', 'ASC']],
  });
  return q === undefined ? posts : posts.filter((p) => p.title.includes(q));
}

// ② 글 하나 — 없으면 404
export async function getPost(slug: string) {
  const post = await Post.findOne({
    where: { slug: slug },
    include: { model: User, attributes: ['name'] },
  });
  if (!post) throw httpError(404, '글을 찾을 수 없습니다');
  return post;
}

// ③ 글 쓰기 — 번호를 정해 넣음, MySQL이 거절한 값은 409 · 400
export async function createPost(input: NewPost, userId: number) {
  try {
    const maxId: number | null = await Post.max('id'); // 가장 큰 번호 — 글이 없으면 null
    return await Post.create({
      id: (maxId ?? 0) + 1, // 지운 글이 있어도 겹치지 않는 번호
      slug: input.slug,
      title: input.title,
      date: input.date,
      summary: input.summary,
      user_id: userId, // 토큰으로 확인한 사람 — controller가 넘김
    });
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
}

// 내 글 찾기 — 없는 글 404, 남의 글 403 (④ ⑤ ⑥이 함께 씀)
async function findMyPost(slug: string, userId: number, forbidden: string) {
  const post = await Post.findOne({ where: { slug: slug } });
  if (!post) throw httpError(404, '글을 찾을 수 없습니다');
  if (post.user_id !== userId) throw httpError(403, forbidden);
  return post;
}

// ④ 글 고치기 — 온 칸만 바꿈
export async function updatePost(slug: string, userId: number, changes: PostChanges) {
  const post = await findMyPost(slug, userId, '내 글만 고칠 수 있습니다');
  if (changes.title) post.title = changes.title;
  if (changes.summary) post.summary = changes.summary;
  await post.save(); // 바뀐 칸만 UPDATE
  return post;
}

// ⑤ 글 지우기
export async function deletePost(slug: string, userId: number) {
  const post = await findMyPost(slug, userId, '내 글만 지울 수 있습니다');
  await post.destroy(); // 찾은 행을 DELETE
}

// ⑥ 대표 그림 — 파일을 받기 전에 그림을 올릴 글(내 글)을 찾음
export async function findPostForCover(slug: string, userId: number) {
  return findMyPost(slug, userId, '내 글에만 그림을 올릴 수 있습니다');
}

// ⑥ 대표 그림 — 저장한 파일의 이름으로 주소를 바꿈
export async function setCover(post: PostModel, filename: string) {
  post.cover_url = `/uploads/${filename}`; // 그림을 받을 주소
  await post.save(); // 바뀐 칸만 UPDATE
  return post;
}
