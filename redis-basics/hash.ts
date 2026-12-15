// hash.ts — Hash : 글 하나의 정보를 필드별로 (DAY60)
import { redis } from './redis.ts';

await redis.connect();
const key = 'study-blog:post-info:use-state';

// ① HSET 키 필드 값 … — 객체로 필드 여럿을 한 번에 (새로 만든 필드의 수)
const added = await redis.hSet(key, {
  title: 'useState — 바뀌는 값을 기억하는 훅',
  author: '김하늘',
  views: 0,
});
console.log(`HSET ${key} title author views →`, added);
// ② HGET 키 필드 — 필드 하나만
console.log(`HGET ${key} author →`, await redis.hGet(key, 'author'));
// ③ HINCRBY 키 필드 늘릴수 — 숫자 필드만 늘림 (다른 필드는 그대로)
console.log(`HINCRBY ${key} views 1 →`, await redis.hIncrBy(key, 'views', 1));
// ④ HGETALL 키 — 모든 필드를 객체로 (값은 글자)
const info = await redis.hGetAll(key);
console.log(`HGETALL ${key} →`, info);
console.log('info.views →', info.views, typeof info.views);
// 끝 — 이 파일이 만든 키를 지우고 연결 닫기
await redis.del(key);
await redis.close();
