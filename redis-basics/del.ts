// del.ts — DEL로 지우고 EXISTS로 있는지 보기 (DAY59)
import { redis } from './redis.ts';

await redis.connect();
await redis.set('study-blog:a', '첫째');
await redis.set('study-blog:b', '둘째');

// ① EXISTS 키 — 있으면 1, 없으면 0
console.log('EXISTS study-blog:a →', await redis.exists('study-blog:a'));

// ② DEL 키 — 지운 키의 수 (이미 없으면 0)
console.log('DEL study-blog:a →', await redis.del('study-blog:a'));
console.log('DEL study-blog:a →', await redis.del('study-blog:a'));
console.log('GET study-blog:a →', await redis.get('study-blog:a'));
console.log('EXISTS study-blog:a →', await redis.exists('study-blog:a'));

// ③ 여러 키를 한 번에 — 배열로 (없는 키 study-blog:c는 세지 않음)
const count = await redis.del(['study-blog:b', 'study-blog:c']);
console.log('DEL study-blog:b study-blog:c →', count);

await redis.close();
