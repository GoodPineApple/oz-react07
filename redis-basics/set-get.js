// set-get.js — SET으로 저장하고 GET으로 읽기 (DAY59)
import { redis } from './redis.js';

await redis.connect(); // Redis에 연결 — 연결한 뒤에 명령을 보냄

// ① SET 키 값 — 저장하면 'OK'
const ok = await redis.set('study-blog:greeting', '안녕하세요');
console.log('SET study-blog:greeting →', ok);
// ② GET 키 — 저장한 값, ③ 없는 키는 null
console.log('GET study-blog:greeting →', await redis.get('study-blog:greeting'));
console.log('GET study-blog:nothing →', await redis.get('study-blog:nothing'));

// ④ 같은 키에 다시 SET — 앞의 값을 덮어씀
await redis.set('study-blog:greeting', '반갑습니다');
console.log('GET study-blog:greeting →', await redis.get('study-blog:greeting'));

// ⑤ 숫자를 넣어도 꺼내면 글자
await redis.set('study-blog:visits', 3);
const visits = await redis.get('study-blog:visits');
console.log('GET study-blog:visits →', visits, typeof visits);

// 끝 — 이 파일이 만든 키를 지우고 연결 닫기
await redis.del(['study-blog:greeting', 'study-blog:visits']);
await redis.close();
