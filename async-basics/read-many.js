// read-many.js — 글 파일 여러 개를 차례로 · 함께 읽고 걸린 시간 재기
import { readFile } from 'node:fs/promises';

// 목록(posts.json)을 먼저 읽어야 읽을 파일 이름을 앎
const posts = JSON.parse(await readFile('data/posts.json', 'utf8'));
const files = posts.map((post) => `data/posts/${post.slug}.json`);
console.log('읽을 파일 :', files);

// ① 차례로 — 한 파일을 다 읽은 뒤 다음 파일
console.time('차례로');
for (let i = 0; i < files.length; i++) {
  const text = await readFile(files[i], 'utf8');
  console.log(JSON.parse(text).title);
}
console.timeEnd('차례로');

// ② 함께 — 셋을 모두 시작해 두고 한꺼번에 기다림
console.time('함께');
const texts = await Promise.all(
  files.map((file) => readFile(file, 'utf8')),
);
texts.forEach((text) => console.log(JSON.parse(text).title));
console.timeEnd('함께');
