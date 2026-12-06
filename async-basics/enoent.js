// enoent.js — 없는 파일을 try · catch로 받고 err의 속성 보기
import { readFile } from 'node:fs/promises';

try {
  await readFile('data/post.json', 'utf8');   // posts.json이 아닌 post.json
} catch (err) {
  console.log('code :', err.code);
  console.log('message :', err.message);
  console.log('syscall · path :', err.syscall, err.path);
}
