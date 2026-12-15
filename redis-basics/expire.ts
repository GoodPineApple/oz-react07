// expire.ts — EXPIRE로 만료 시간을 붙이고 TTL로 남은 시간 보기 (DAY59)
import { redis } from './redis.ts';

// ms 밀리초 기다리기 (DAY 17 35장의 wait)
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

await redis.connect();
const key = 'study-blog:temp';

// ① 만료 없이 SET — TTL -1 (만료 없음)
await redis.set(key, '잠깐 쓰는 값');
console.log(`TTL ${key} →`, await redis.ttl(key));

// ② EXPIRE 키 10 — 10초 뒤 저절로 지워짐 (붙이면 1)
console.log(`EXPIRE ${key} 10 →`, await redis.expire(key, 10));
console.log(`TTL ${key} →`, await redis.ttl(key));

// ③ 3초 기다린 뒤 — 남은 초가 줄어듦
await wait(3000);
console.log(`3초 뒤 TTL ${key} →`, await redis.ttl(key));

// ④ 만료가 지난 뒤 — GET null, TTL -2 (키가 없음)
await wait(8000);
console.log(`11초 뒤 GET ${key} →`, await redis.get(key));
console.log(`11초 뒤 TTL ${key} →`, await redis.ttl(key));

// ⑤ SET할 때 만료를 함께 — SET 키 값 EX 60
await redis.set(key, '60초 동안 쓰는 값', {
  expiration: { type: 'EX', value: 60 },
});
console.log(`SET … EX 60 뒤 TTL ${key} →`, await redis.ttl(key));

// ⑥ 만료 옵션 없이 다시 SET — 앞의 만료가 사라짐 (TTL -1)
await redis.set(key, '덮어쓴 값');
console.log(`다시 SET 뒤 TTL ${key} →`, await redis.ttl(key));

// 끝 — 이 파일이 만든 키를 지우고 연결 닫기
await redis.del(key);
await redis.close();
