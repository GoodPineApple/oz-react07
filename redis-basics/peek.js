// peek.js — API가 Redis에 둔 글 캐시의 남은 시간(TTL)과 값 보기 (DAY59)
import { redis } from './redis.js';

await redis.connect();
const key = 'study-blog:post:use-state'; // routes/posts.js ②가 만드는 키

console.log(`TTL ${key} →`, await redis.ttl(key));
console.log(`GET ${key} →`, await redis.get(key));

await redis.close();
