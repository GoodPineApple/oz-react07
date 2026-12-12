// sorted-set.js — Sorted Set : 조회수를 점수로 인기 글 순위 (DAY60)
import { redis } from './redis.js';

await redis.connect();
const key = 'study-blog:popular';

// ① ZADD 키 점수 값 … — 값마다 점수를 붙여 넣음 (새로 넣은 개수)
const added = await redis.zAdd(key, [
  { score: 5, value: 'use-state' },
  { score: 3, value: 'use-effect' },
  { score: 4, value: 'custom-hook' },
]);
console.log(`ZADD ${key} 5 use-state 3 use-effect 4 custom-hook →`, added);
// ② ZINCRBY 키 늘릴수 값 — 점수를 늘리고 새 점수를 돌려줌 (조회수 +3)
console.log(`ZINCRBY ${key} 3 use-effect →`, await redis.zIncrBy(key, 3, 'use-effect'));
// ③ ZRANGE 키 0 -1 REV — 점수가 큰 차례로 모두 (인기 글 순위)
console.log(`ZRANGE ${key} 0 -1 REV →`, await redis.zRange(key, 0, -1, { REV: true }));
// ④ ZRANGE 키 0 1 REV WITHSCORES — 위의 두 개를 점수와 함께
const top2 = await redis.zRangeWithScores(key, 0, 1, { REV: true });
console.log(`ZRANGE ${key} 0 1 REV WITHSCORES →`, top2);

// 끝 — 이 파일이 만든 키를 지우고 연결 닫기
await redis.del(key);
await redis.close();
