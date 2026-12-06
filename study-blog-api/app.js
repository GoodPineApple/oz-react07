// app.js — 공부 노트 API : Express로 글 목록 · 글 하나 · 글 쓰기 (DAY50)
import express from 'express';
import { readFile } from 'node:fs/promises';

const app = express();
const PORT = process.env.PORT || 8080;

// 서버를 켤 때 DAY 43의 posts.json을 한 번 읽어 배열로 — 메모리에만 있음
const posts = JSON.parse(await readFile('data/posts.json', 'utf8'));

// POST로 온 JSON 본문을 req.body에 넣는 줄 (미들웨어는 DAY 51)
app.use(express.json());

// ① 서버 확인 — GET /
app.get('/', (req, res) => {
  res.send('공부 노트 API');
});

// ② 글 목록 — GET /posts, 제목으로 거르기 — GET /posts?q=use
app.get('/posts', (req, res) => {
  const { q } = req.query;
  const found = q ? posts.filter((p) => p.title.includes(q)) : posts;
  res.json(found);
});

// ③ 글 하나 — GET /posts/use-state
app.get('/posts/:slug', (req, res) => {
  const post = posts.find((p) => p.slug === req.params.slug);
  if (!post) {
    return res.status(404).json({ message: '글을 찾을 수 없습니다' });
  }
  res.json(post);
});

// ④ 글 쓰기 — POST /posts (본문은 JSON)
app.post('/posts', (req, res) => {
  const { slug, title, date, summary } = req.body;
  if (!slug || !title) {
    return res.status(400).json({ message: 'slug와 title이 필요합니다' });
  }
  const post = {
    id: posts.length + 1,
    slug: slug,
    title: title,
    date: date,
    summary: summary,
    sections: [], // 소제목 · 참고 문서는 비워 둠
    sources: [],
  };
  posts.push(post);
  res.status(201).json(post);
});

app.listen(PORT, (error) => {
  if (error) throw error; // 포트를 이미 쓰는 중이면 여기서 멈춤
  console.log(`http://localhost:${PORT} 에서 요청을 기다립니다`);
});
