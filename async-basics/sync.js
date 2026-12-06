// sync.js — DAY 48의 readFileSync : 다 읽을 때까지 다음 줄이 기다림
import { readFileSync } from 'node:fs';

console.log('1. 읽기 시작');
const text = readFileSync('data/posts.json', 'utf8');
const posts = JSON.parse(text);
console.log(`2. 다 읽음 — 글 ${posts.length}편`);
console.log('3. 다음 줄');
