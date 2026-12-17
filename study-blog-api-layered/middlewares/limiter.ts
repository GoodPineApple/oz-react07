// middlewares/limiter.ts — 로그인 시도 제한 미들웨어 (DAY57)
// 같은 IP에서 15분 동안 로그인에 5번 실패하면, 그 뒤 로그인 요청은 429
import { rateLimit } from 'express-rate-limit';
import { httpError } from '../errors.ts';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분(밀리초) 동안 센 횟수를 기억
  limit: 5, // 그동안 5번까지 — 여섯째부터 handler
  skipSuccessfulRequests: true, // 성공한 로그인은 세지 않음 — 실패만 셈
  standardHeaders: 'draft-8', // RateLimit 헤더로 남은 횟수를 알림
  legacyHeaders: false, // 옛 X-RateLimit-* 헤더는 보내지 않음
  handler: (req, res, next) => {
    next(httpError(429, '로그인 시도가 너무 많습니다. 잠시 뒤 다시 시도하세요'));
  },
});

export default loginLimiter;
