// no-catch.js — catch 없이 실패하면 : Node.js가 오류를 찍고 멈춤
import { readFile } from 'node:fs/promises';

const text = await readFile('data/post.json', 'utf8');   // 없는 파일
console.log('이 줄은 실행되지 않음', text.length);
