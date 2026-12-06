// steps.js — nested.js와 같은 일을 async · await로 : 위에서 아래로
import { readFile, writeFile } from 'node:fs/promises';

try {
  const text = await readFile('data/posts.json', 'utf8');
  const titles = JSON.parse(text).map((post) => post.title);
  const json = JSON.stringify(titles, null, 2);
  await writeFile('data/titles.json', json);
  const saved = await readFile('data/titles.json', 'utf8');
  console.log('titles.json에 쓴 제목 :', JSON.parse(saved));
} catch (err) {
  console.log('실패 :', err.code);
}
