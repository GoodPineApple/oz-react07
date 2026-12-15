// redis.ts — Redis에 연결하는 클라이언트 (DAY59)
import { createClient } from 'redis';
import { env } from './env.ts';

// .env의 REDIS_URL — redis://default:비밀번호@호스트:포트
export const redis = createClient({ url: env('REDIS_URL') });

// 연결 오류는 error 이벤트로 옴 — 듣지 않으면 오류가 날 때 프로그램이 멈춤
redis.on('error', (err) => {
  console.error('Redis 오류 :', err.message || err.code);
});
