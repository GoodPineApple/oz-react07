// nested.js — 읽고 → 쓰고 → 다시 읽기를 콜백으로 : 콜백 지옥
import { readFile, writeFile } from 'node:fs';

readFile('data/posts.json', 'utf8', (err, text) => {
  if (err) {
    console.log('읽기 실패 :', err.code);
    return;
  }
  const titles = JSON.parse(text).map((post) => post.title);
  const json = JSON.stringify(titles, null, 2);
  writeFile('data/titles.json', json, (err) => {
    if (err) {
      console.log('쓰기 실패 :', err.code);
      return;
    }
    readFile('data/titles.json', 'utf8', (err, saved) => {
      if (err) {
        console.log('읽기 실패 :', err.code);
        return;
      }
      console.log('titles.json에 쓴 제목 :', JSON.parse(saved));
    });
  });
});
