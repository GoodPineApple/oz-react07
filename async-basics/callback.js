// callback.js — 콜백으로 읽기 : 읽기를 맡기고 다음 줄로
import { readFile } from 'node:fs';

console.log('1. 읽기 시작');
readFile('data/posts.json', 'utf8', (err, text) => {
  if (err) {
    console.log('읽기 실패 :', err.code);
    return;
  }
  const posts = JSON.parse(text);
  console.log(`3. 다 읽음 — 글 ${posts.length}편`);
});
console.log('2. 다음 줄');
