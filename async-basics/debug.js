// debug.js — debugger 줄에서 멈춰 값 보기 (npm run debug)
import { readFile } from 'node:fs/promises';

const posts = JSON.parse(await readFile('data/posts.json', 'utf8'));
for (let i = 0; i < posts.length; i++) {
  debugger;   // 디버거를 붙여 실행하면 여기서 멈춤
  console.log(posts[i].slug, posts[i].sections.length);
}
