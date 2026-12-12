// keys.js — API가 Redis에 둔 키를 찾아 자료구조와 남은 시간(TTL) 보기 (DAY60)
import { redis } from './redis.js';

await redis.connect();

// KEYS 패턴 — 이름이 패턴에 맞는 키를 모두 (차례는 정해지지 않음)
// 키를 모두 살피는 명령이라 키가 많은 운영 데이터베이스에서는 쓰지 않음
const keys = await redis.keys('study-blog:*');
console.log(`KEYS study-blog:* → ${keys.length}개`);
for (let i = 0; i < keys.length; i++) {
  const type = await redis.type(keys[i]); // string · list · set · zset · hash
  console.log(keys[i], '→', type, '· TTL', await redis.ttl(keys[i]));
}

await redis.close();
