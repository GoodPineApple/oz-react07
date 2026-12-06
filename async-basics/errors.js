// errors.js — 실패 나누기 : 파일이 없으면 ENOENT, JSON이 아니면 SyntaxError
import { readFile } from 'node:fs/promises';

async function loadJSON(file) {
  const text = await readFile(file, 'utf8');   // 파일이 없으면 여기서 실패
  return JSON.parse(text);                      // JSON이 아니면 여기서 실패
}

const files = ['data/posts.json', 'data/post.json', 'data/broken.json'];
for (let i = 0; i < files.length; i++) {
  try {
    const data = await loadJSON(files[i]);
    console.log(`${files[i]} — 글 ${data.length}편`);
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.log(`${files[i]} — 파일이 없음 (${err.code})`);
    } else if (err.name === 'SyntaxError') {
      console.log(`${files[i]} — JSON이 아님 (${err.name})`);
    } else {
      throw err;   // 생각하지 못한 오류는 다시 던짐
    }
  }
}
