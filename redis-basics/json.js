// json.js — 객체는 JSON 글자로 바꿔 SET하고, GET한 글자는 JSON.parse로 (DAY59)
import { redis } from './redis.js';

await redis.connect();
const key = 'study-blog:sample-post';
const post = { slug: 'use-state', title: 'useState — 바뀌는 값을 기억하는 훅', user_id: 1 };

// ① 객체를 JSON.stringify로 글자로 바꿔 SET (DAY 20 41장)
await redis.set(key, JSON.stringify(post));

// ② GET한 값은 글자 — JSON.parse로 다시 객체
const text = await redis.get(key);
console.log(`GET ${key} →`, text, typeof text);
const saved = JSON.parse(text);
console.log('JSON.parse →', saved.title, typeof saved);

// 끝 — 이 파일이 만든 키를 지우고 연결 닫기
await redis.del(key);
await redis.close();
