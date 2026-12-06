// split.js — 글마다 파일 하나로 나눠 쓰기 : data/posts/<slug>.json
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const posts = JSON.parse(await readFile('data/posts.json', 'utf8'));
await mkdir('data/posts', { recursive: true });   // 이미 있어도 오류 없음

// 서로 다른 파일 셋을 함께 쓰고, 모두 끝날 때까지 기다림
await Promise.all(
  posts.map((post) => {
    const file = `data/posts/${post.slug}.json`;
    return writeFile(file, JSON.stringify(post, null, 2));
  }),
);
const names = posts.map((post) => `${post.slug}.json`);
console.log(`글 ${posts.length}편을 파일로 나눔 :`, names);
