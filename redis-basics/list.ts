// list.ts — List : 최근 본 글을 넣은 차례대로 (DAY60)
import { redis } from './redis.ts';

await redis.connect();
const key = 'study-blog:recent';

// ① LPUSH 키 값… — 하나씩 맨 앞에 넣고 길이를 돌려줌 (같은 값도 또 들어감)
const n = await redis.lPush(key, ['use-state', 'use-effect', 'custom-hook', 'use-state']);
console.log(`LPUSH ${key} use-state use-effect custom-hook use-state →`, n);
// ② LRANGE 키 0 -1 — 처음부터 끝까지 (마지막에 넣은 글이 맨 앞)
console.log(`LRANGE ${key} 0 -1 →`, await redis.lRange(key, 0, -1));
// ③ LTRIM 키 0 2 — 앞의 세 개만 남김 (최근 본 글 세 개)
console.log(`LTRIM ${key} 0 2 →`, await redis.lTrim(key, 0, 2));
console.log(`LRANGE ${key} 0 -1 →`, await redis.lRange(key, 0, -1));
// ④ TYPE 키 — 값의 자료구조, List 키에 String 명령(GET)을 보내면 오류
console.log(`TYPE ${key} →`, await redis.type(key));
try {
  await redis.get(key);
} catch (err) {
  // catch의 err는 unknown — Error인지 확인한 뒤 message를 읽음
  if (err instanceof Error) console.log(`GET ${key} →`, err.message);
}
// 끝 — 이 파일이 만든 키를 지우고 연결 닫기
await redis.del(key);
await redis.close();
