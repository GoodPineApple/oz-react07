// blocked.ts — 타입 · 모델 · MySQL이 막는 값
import { ValidationError, UniqueConstraintError } from 'sequelize';
import { sequelize } from './db.ts';
import { Post } from './models.ts';

// ① title이 빠진 글 — allowNull: false가 SQL을 보내기 전에 막음
try {
  // @ts-expect-error 일부러 title을 뺌 — 이 줄을 지우면 tsc가 알려 줌
  await Post.create({
    id: 5, slug: 'no-title', date: '2026-11-14', summary: '제목 없음',
  });
} catch (error) {
  if (!(error instanceof ValidationError)) throw error;   // 다른 오류는 그대로 멈춤
  console.log(error.name, '·', error.message);
}

// ② slug가 겹치는 글 — MySQL의 UNIQUE가 막음 (DAY 43의 1062)
try {
  await Post.create({
    id: 6, slug: 'use-state', title: '주소가 겹치는 글',
    date: '2026-11-14', summary: '겹침',
  });
} catch (error) {
  if (!(error instanceof UniqueConstraintError)) throw error;
  console.log(error.name, '·', error.parent.message);
}

await sequelize.close();
