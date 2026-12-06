// flow.js — await에서 멈추는 것은 그 함수 안뿐 : 기다리는 동안 다른 일
import { readFile } from 'node:fs/promises';

async function loadPosts() {
  console.log('2. 읽기 시작');
  const text = await readFile('data/posts.json', 'utf8');
  console.log('4. 다 읽음');
  return JSON.parse(text);
}

console.log('1. 시작');
const promise = loadPosts();
console.log('3. 기다리는 동안 다른 일');
const posts = await promise;
console.log(`5. 글 ${posts.length}편을 받음`);
