// crud.ts — 모델로 Atlas의 문서를 넣고 · 읽고 · 고치고 · 지우고 · 잇기
// DAY 46에 글 세 편을 넣은 내 Atlas 클러스터에서 돌립니다 (.env의 MONGODB_URI)
import mongoose from 'mongoose';
import { env } from './env.ts';
import { User, Post } from './models.ts';
import type { IUser } from './models.ts';

await mongoose.connect(env('MONGODB_URI'), { dbName: 'study_blog' });

// ① 넣기 — create (DAY 46 ②의 넷째 글)
const post = await Post.create({
  id: 4, slug: 'context-api', title: 'Context API — 함께 쓰는 값',
  date: '2026-11-14', tags: ['React', '전역 상태'],
  summary: 'props 없이 여러 컴포넌트가 같은 값을 꺼내 씁니다.',
});
console.log(post._id);

// ② 읽기 — find · findOne (findOne은 못 찾으면 null)
const posts = await Post.find({}, { title: 1 });
console.log(posts.map((p) => p.title));
const first = await Post.findOne({ slug: 'use-state' });
console.log(first?.date);

// ③ 고치기 — updateOne ($set은 Mongoose가 붙임)
const updated = await Post.updateOne({ slug: 'context-api' },
  { title: 'Context API — 전역 상태' });
console.log(updated.matchedCount, updated.modifiedCount);

// ④ 지우기 — deleteOne
const deleted = await Post.deleteOne({ slug: 'context-api' });
console.log(deleted.deletedCount);

// ⑤ 잇기 — 글쓴이 문서의 _id를 author에, populate로 함께 읽기
const sky = (await User.findOne({ email: 'sky@example.com' }))
  ?? (await User.create({ email: 'sky@example.com', name: '김하늘' }));
await Post.updateOne({ slug: 'use-state' }, { author: sky._id });
const withAuthor = await Post.findOne({ slug: 'use-state' })
  .populate<{ author: IUser }>('author', 'name');   // author 자리가 글쓴이 문서로
console.log(withAuthor?.author.name);

await mongoose.disconnect();
