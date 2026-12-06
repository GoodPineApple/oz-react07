// settled.js — 하나가 없을 때 : Promise.all은 통째로 실패, allSettled는 하나씩
import { readFile } from 'node:fs/promises';

const files = [
  'data/posts/use-state.json',
  'data/posts/use-memo.json',   // 없는 파일
  'data/posts/custom-hook.json',
];
try {
  await Promise.all(files.map((file) => readFile(file, 'utf8')));
} catch (err) {
  console.log('Promise.all :', err.code, err.path);
}

const results = await Promise.allSettled(
  files.map((file) => readFile(file, 'utf8')),
);
results.forEach((result) => {
  if (result.status === 'fulfilled') {
    console.log('성공 :', JSON.parse(result.value).title);
  } else {
    console.log('실패 :', result.reason.code, result.reason.path);
  }
});
