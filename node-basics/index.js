// index.js — 공부 노트의 글 파일을 읽고 요약 파일 쓰기
import fs from 'node:fs';
import path from 'node:path';
import { formatPost } from './format.js';

// ① 읽기 — JSON 글자를 읽어 배열로
const postsPath = path.join('data', 'posts.json');
const text = fs.readFileSync(postsPath, 'utf8');
const posts = JSON.parse(text);
console.log(`${postsPath}에서 글 ${posts.length}편을 읽었습니다`);

// ② 제목 찍기
posts.forEach((post) => console.log(formatPost(post)));

// ③ 쓰기 — out 폴더를 만들고 요약 파일을 씀
const lines = posts.map((post) => `${formatPost(post)}\n   ${post.summary}`);
fs.mkdirSync('out', { recursive: true });
const summaryPath = path.join('out', 'summary.txt');
fs.writeFileSync(summaryPath, lines.join('\n\n') + '\n');
console.log(`${summaryPath}에 요약을 썼습니다`);
