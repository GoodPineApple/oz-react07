// http-server.js — Express 없이 http 모듈만으로 만든 서버 (비교용)
import http from 'node:http';
import { readFile } from 'node:fs/promises';

const PORT = process.env.PORT || 8080;
const posts = JSON.parse(await readFile('data/posts.json', 'utf8'));

const server = http.createServer((req, res) => {
  // 메서드와 주소를 글자 그대로 비교 — 주소가 늘면 if도 늘어남
  if (req.method === 'GET' && req.url === '/posts') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(posts));
    return;
  }
  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ message: '없는 주소입니다' }));
});

server.listen(PORT, () => {
  console.log(`http://localhost:${PORT} 에서 요청을 기다립니다 (http 모듈)`);
});
