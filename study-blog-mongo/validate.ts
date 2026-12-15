// validate.ts — Atlas에 붙지 않고 해 보는 모델 · 검사 · 조건 문서 (npm run validate)
import mongoose from 'mongoose';
import { User, Post, Comment } from './models.ts';
import { postFilter } from './routes/posts.ts';

// ① 세 모델이 쓰는 컬렉션 이름
console.log(User.collection.collectionName, Post.collection.collectionName,
  Comment.collection.collectionName);

// ② 댓글 문서 — post에 글 문서의 _id를 담음
const post = new Post({ slug: 'use-effect', title: 'useEffect — 그린 뒤에 할 일' });
const comment = new Comment({
  post: post._id,
  name: '박별',
  text: '의존성 배열 예시가 더 있으면 좋겠어요',
});
console.log(comment.toObject());
await comment.validate(); // 통과하면 아무 일 없음
console.log('통과');

// ③ 빠진 필드 — required인 필드가 없으면 ValidationError
try {
  await new Comment({ text: '어느 글의 댓글인지 모르는 댓글' }).validate();
} catch (error) {
  // catch의 error는 unknown — Mongoose의 ValidationError인지 확인한 뒤 씀
  if (error instanceof mongoose.Error.ValidationError) {
    console.log(error.name);
    console.log(error.message);
  }
}

// ④ 쿼리 스트링 → MongoDB에 보낼 조건 문서 (routes/posts.ts의 postFilter)
console.log(postFilter({ tag: 'Hook' }));
console.log(postFilter({ from: '2026-10-02', to: '2026-10-31' }));
console.log(postFilter({ tag: 'Hook', q: 'use' }));
