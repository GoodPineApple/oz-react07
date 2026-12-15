// seed.ts — study_blog의 users · posts · comments를 처음 상태로 (npm run seed)
// 세 컬렉션의 문서를 모두 지우고 다시 넣음 — DAY 46 · 52에서 넣은 문서도 지워짐
import mongoose from 'mongoose';
import { readFile } from 'node:fs/promises';
import { env } from './env.ts';
import { User, Post, Comment } from './models.ts';
import type { IPost } from './models.ts';

await mongoose.connect(env('MONGODB_URI'), { dbName: 'study_blog' });

// ① 지우기 — 조건이 빈 deleteMany({})는 모든 문서
await Comment.deleteMany({});
await Post.deleteMany({});
await User.deleteMany({});

// ② 글쓴이 셋 — DAY 44 users와 같은 사람
const [sky, sea] = await User.create([
  { email: 'sky@example.com', name: '김하늘' },
  { email: 'sea@example.com', name: '이바다' },
  { email: 'star@example.com', name: '박별' }, // 아직 글이 없는 사람
]);

// ③ 글 셋 — data/posts.json(DAY 43의 글 + tags)에 글쓴이 문서의 _id를 붙여서
const data: IPost[] = JSON.parse(await readFile('data/posts.json', 'utf8'));
const [first, second] = await Post.create([
  { ...data[0], author: sky._id },
  { ...data[1], author: sky._id },
  { ...data[2], author: sea._id },
]);

// ④ 댓글 셋 — DAY 46 ⑥ · ⑦의 댓글, post에 글 문서의 _id
await Comment.create([
  { post: first._id, name: '이바다', text: '업데이트 함수 쓰는 법이 도움이 됐어요' },
  { post: second._id, name: '김하늘', text: '정리 함수가 언제 불리는지 알게 됐어요' },
  { post: second._id, name: '박별', text: '의존성 배열 예시가 더 있으면 좋겠어요' },
]);

console.log('users', await User.countDocuments(),
  '· posts', await Post.countDocuments(),
  '· comments', await Comment.countDocuments());
await mongoose.disconnect();
