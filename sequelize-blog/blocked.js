// blocked.js — 모델이 막는 값과 MySQL이 막는 값
import { sequelize } from './db.js';
import { Post } from './models.js';

// ① title이 빠진 글 — allowNull: false가 SQL을 보내기 전에 막음
try {
  await Post.create({
    id: 5, slug: 'no-title', date: '2026-11-14', summary: '제목 없음',
  });
} catch (error) {
  console.log(error.name, '·', error.message);
}

// ② slug가 겹치는 글 — MySQL의 UNIQUE가 막음 (DAY 43의 1062)
try {
  await Post.create({
    id: 6, slug: 'use-state', title: '주소가 겹치는 글',
    date: '2026-11-14', summary: '겹침',
  });
} catch (error) {
  console.log(error.name, '·', error.parent.sqlMessage);
}

await sequelize.close();
