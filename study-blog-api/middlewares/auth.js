// middlewares/auth.js — 인증 미들웨어 (DAY55 · DAY57)
// Authorization 헤더의 토큰을 확인해 req.user에 담음 — 없거나 틀리면 401 오류를 던짐
import jwt from 'jsonwebtoken';
import { httpError } from '../errors.js';

export default function requireAuth(req, res, next) {
  const header = req.get('Authorization') ?? ''; // 헤더가 없으면 빈 글자
  const [scheme, token] = header.split(' '); // 'Bearer 토큰' → ['Bearer', 토큰]
  if (scheme !== 'Bearer' || !token) {
    throw unauthorized('로그인이 필요합니다');
  }

  let payload;
  try {
    // 서명과 만료 시간을 확인 — 맞으면 payload, 틀리면 오류를 던짐
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw unauthorized('토큰이 만료되었습니다');
    }
    throw unauthorized('토큰이 올바르지 않습니다');
  }

  req.user = { id: payload.id }; // 뒤의 라우트가 쓸 요청한 사람
  next();
}

// 401 오류 — 어떤 방식(Bearer)으로 인증하는지 알리는 헤더를 함께 담음 (⑦이 응답에 붙임)
function unauthorized(message) {
  const error = httpError(401, message);
  error.headers = { 'WWW-Authenticate': 'Bearer' };
  return error;
}
