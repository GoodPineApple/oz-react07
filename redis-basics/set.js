// set.js — Set : 글에 붙은 태그를 겹치지 않게 (DAY60)
import { redis } from './redis.js';

await redis.connect();
const a = 'study-blog:tags:use-state';
const b = 'study-blog:tags:use-effect';

// ① SADD 키 값… — 새로 넣은 개수를 돌려줌, 이미 있는 값은 넣지 않음
console.log(`SADD ${a} react hook state →`, await redis.sAdd(a, ['react', 'hook', 'state']));
console.log(`SADD ${a} react →`, await redis.sAdd(a, 'react'));
// ② SMEMBERS 키 — 모든 값 (차례는 정해지지 않음)
console.log(`SMEMBERS ${a} →`, await redis.sMembers(a));
// ③ SISMEMBER 키 값 — 있으면 1, 없으면 0
console.log(`SISMEMBER ${a} hook →`, await redis.sIsMember(a, 'hook'));
console.log(`SISMEMBER ${a} effect →`, await redis.sIsMember(a, 'effect'));
// ④ SINTER 키 키 — 두 글에 함께 붙은 태그 (교집합)
await redis.sAdd(b, ['react', 'hook', 'effect']);
console.log(`SINTER ${a} ${b} →`, await redis.sInter([a, b]));

// 끝 — 이 파일이 만든 키를 지우고 연결 닫기
await redis.del([a, b]);
await redis.close();
