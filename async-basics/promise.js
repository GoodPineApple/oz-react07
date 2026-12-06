// promise.js — Promise로 읽기 (node:fs/promises)
import { readFile } from 'node:fs/promises';

const promise = readFile('data/posts.json', 'utf8');
console.log(promise);

promise
  .then((text) => {
    const posts = JSON.parse(text);
    console.log(`다 읽음 — 글 ${posts.length}편`);
  })
  .catch((err) => {
    console.log('읽기 실패 :', err.code);
  });
