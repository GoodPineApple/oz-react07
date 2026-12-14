// validate.ts — Atlas에 붙지 않고 해 보는 모델 · 검사
import mongoose from 'mongoose';
import { User, Post } from './models.ts';

// 모델이 쓰는 컬렉션 이름
console.log(User.collection.collectionName, Post.collection.collectionName);

const ok = new Post({
  id: 4,
  slug: 'context-api',
  title: 'Context API — 함께 쓰는 값',
  tags: ['React', '전역 상태'],
});
console.log(ok.toObject());   // _id가 붙은 문서
await ok.validate();          // 통과하면 아무 일 없음
console.log('통과');

const bad = new Post({ summary: 'slug도 title도 없는 글' });
try {
  await bad.validate();
} catch (error) {
  if (!(error instanceof mongoose.Error.ValidationError)) throw error;
  console.log(error.name);      // ValidationError
  console.log(error.message);   // 무엇이 빠졌는지
}
