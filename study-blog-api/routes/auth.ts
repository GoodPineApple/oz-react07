// routes/auth.ts — 인증 라우터 : /auth로 시작하는 주소 (DAY60 — 로그인 세션을 Redis에 · 로그아웃)
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UniqueConstraintError } from 'sequelize';
import { User } from '../models.ts';
import { env } from '../env.ts';
import requireAuth from '../middlewares/auth.ts';
import type { AuthUser } from '../middlewares/auth.ts';
import loginLimiter from '../middlewares/limiter.ts';
import { httpError } from '../errors.ts';
import { redis } from '../redis.ts';

const router = express.Router();
const JWT_SECRET = env('JWT_SECRET'); // .env에 없으면 서버가 켜지지 않음
// 로그인이 이어지는 시간(초) — 토큰의 만료와 Redis 세션 키의 TTL을 같게 (DAY60)
const SESSION_SECONDS = 60 * 60; // 1시간

// 요청 본문의 모양 — 칸을 빠뜨릴 수 있어 모두 ?
interface AuthBody {
  email?: string;
  password?: string;
  name?: string;
}

// ① 회원가입 — POST /auth/signup (비밀번호는 bcrypt 해시로 바꿔 저장)
router.post('/signup', async (req, res) => {
  const { email, password, name }: AuthBody = req.body ?? {};
  if (!email || !password || !name) {
    throw httpError(400, 'email · password · name이 필요합니다');
  }
  if (password.length < 8) {
    throw httpError(400, '비밀번호는 8자 이상이어야 합니다');
  }
  try {
    const hash = await bcrypt.hash(password, 10); // 10 — 작업 계수
    const maxId: number | null = await User.max('id');
    const user = await User.create({
      id: (maxId ?? 0) + 1,
      email: email,
      name: name,
      password_hash: hash, // 비밀번호 대신 해시를 저장
    });
    res.status(201).json({
      data: { id: user.id, email: user.email, name: user.name }, // 해시는 빼고
    });
  } catch (error) {
    // 겹치는 email — MySQL의 UNIQUE가 거절함 (DAY 53과 같음)
    if (error instanceof UniqueConstraintError) {
      throw httpError(409, '이미 있는 email입니다');
    }
    throw error;
  }
});

// ② 로그인 — POST /auth/login (loginLimiter가 실패 횟수를 셈 — 많으면 429)
router.post('/login', loginLimiter, async (req, res) => {
  const { email, password }: AuthBody = req.body ?? {};
  if (!email || !password) {
    throw httpError(400, 'email과 password가 필요합니다');
  }
  const user = await User.findOne({ where: { email: email } });
  // 저장된 해시와 비교 — 없는 사람 · 비밀번호가 없는 사람이면 false
  let ok = false;
  if (user && user.password_hash) {
    ok = await bcrypt.compare(password, user.password_hash);
  }
  if (!user || !ok) {
    // email과 비밀번호 가운데 어느 쪽이 틀렸는지 알려 주지 않음
    throw httpError(401, '이메일 또는 비밀번호가 맞지 않습니다');
  }
  // 세션 — 로그인할 때마다 새 세션 번호를 만들어 Redis에 SESSION_SECONDS 동안 (DAY60)
  const sid = crypto.randomUUID();
  await redis.set(`study-blog:session:${sid}`, String(user.id), {
    expiration: { type: 'EX', value: SESSION_SECONDS },
  });
  // 토큰에는 사람 번호와 세션 번호 — JWT_SECRET으로 서명, 세션과 같은 시간 뒤 만료
  const payload: AuthUser = { id: user.id, sid: sid };
  const token = jwt.sign(payload, JWT_SECRET, {
    expiresIn: SESSION_SECONDS,
  });
  res.json({ data: { token: token } });
});

// ③ 내 정보 — GET /auth/me (requireAuth가 토큰과 세션을 확인하고 req.user를 채움)
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findByPk(req.user!.id, { // !: requireAuth를 지나 user가 있음
    attributes: ['id', 'email', 'name'], // password_hash는 빼고
  });
  if (!user) throw httpError(404, '사용자를 찾을 수 없습니다');
  res.json({ data: user });
});

// ④ 로그아웃 — POST /auth/logout (Redis의 세션 키를 지움 — 같은 토큰도 바로 401) (DAY60)
router.post('/logout', requireAuth, async (req, res) => {
  await redis.del(`study-blog:session:${req.user!.sid}`);
  res.status(204).end();
});

export default router;
