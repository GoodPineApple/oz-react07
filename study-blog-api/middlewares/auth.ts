// middlewares/auth.ts — 인증 미들웨어 (DAY55)
// Authorization 헤더의 토큰을 확인해 req.user에 담음 — 없거나 틀리면 401
import jwt from 'jsonwebtoken';
import type { JwtPayload } from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { env } from '../env.ts';

// 토큰에 담는 값 — 요청한 사람의 번호
export interface AuthUser {
  id: number;
}

// Express의 req에 user 칸을 더함 — requireAuth를 지난 요청에만 있어 ?
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

const JWT_SECRET = env('JWT_SECRET'); // .env에 없으면 서버가 켜지지 않음

export default function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.get('Authorization') ?? ''; // 헤더가 없으면 빈 글자
  const [scheme, token] = header.split(' '); // 'Bearer 토큰' → ['Bearer', 토큰]
  if (scheme !== 'Bearer' || !token) {
    return unauthorized(res, '로그인이 필요합니다');
  }

  let payload: string | JwtPayload;
  try {
    // 서명과 만료 시간을 확인 — 맞으면 payload, 틀리면 오류를 던짐
    payload = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return unauthorized(res, '토큰이 만료되었습니다');
    }
    return unauthorized(res, '토큰이 올바르지 않습니다');
  }
  // verify가 돌려주는 값은 string | JwtPayload — 숫자 id가 있는지 확인
  if (typeof payload === 'string' || typeof payload.id !== 'number') {
    return unauthorized(res, '토큰이 올바르지 않습니다');
  }

  req.user = { id: payload.id }; // 뒤의 라우트가 쓸 요청한 사람
  next();
}

// 401 응답 — 어떤 방식(Bearer)으로 인증하는지 WWW-Authenticate 헤더로 알림
function unauthorized(res: Response, message: string) {
  res.set('WWW-Authenticate', 'Bearer');
  return res.status(401).json({ error: { message } });
}
