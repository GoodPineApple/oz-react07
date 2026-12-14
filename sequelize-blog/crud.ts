// crud.ts — 모델로 읽고 · 넣고 · 고치고 · 지우고 · 잇기
// DAY 44 queries.sql ①~⑦과 같은 일을 Sequelize 모델로 합니다
import { sequelize } from './db.ts';
import { User, Post } from './models.ts';

// ① 읽기 — findAll
const users = await User.findAll();
console.log(users.map((u) => u.toJSON()));

// ② 거르기 — where
const mine = await Post.findAll({
  attributes: ['id', 'title'],
  where: { user_id: 1 },
});
console.log(mine.map((p) => p.toJSON()));

// ③ 넣기 — create
const post = await Post.create({
  id: 4, slug: 'context-api', title: 'Context API — 함께 쓰는 값',
  date: '2026-11-14', user_id: 2,
  summary: 'props 없이 여러 컴포넌트가 같은 값을 꺼내 씁니다.',
});
console.log(post.toJSON());

// ④ 고치기 — update (고친 행 수를 돌려줌)
const [changed] = await Post.update(
  { title: 'Context API — 전역 상태' },
  { where: { id: 4 } },
);
console.log('고친 행', changed);

// ⑤ 지우기 — destroy (지운 행 수를 돌려줌)
const removed = await Post.destroy({ where: { id: 4 } });
console.log('지운 행', removed);

// ⑥ 잇기 — include (JOIN)
const withUser = await Post.findAll({
  attributes: ['id', 'title'],
  include: { model: User, attributes: ['name'] },
  order: [['id', 'ASC']],   // ORDER BY — 줄의 차례
});
withUser.forEach((p) => console.log(p.id, p.User?.name, p.title));

// ⑦ 글이 없는 사람까지 — User에서 Post를 include
const people = await User.findAll({
  attributes: ['name'],
  include: { model: Post, attributes: ['title'] },
  order: [['id', 'ASC']],
});
people.forEach((u) => console.log(u.name, u.Posts?.length));

await sequelize.close();
