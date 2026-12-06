// await.js — async · await로 읽기 : ES 모듈은 맨 바깥에서도 await
import { readFile } from 'node:fs/promises';

try {
  const text = await readFile('data/posts.json', 'utf8');
  const posts = JSON.parse(text);
  console.log(`다 읽음 — 글 ${posts.length}편`);
  posts.forEach((post) => console.log(post.date, post.title));
} catch (err) {
  console.log('읽기 실패 :', err.code);
}
