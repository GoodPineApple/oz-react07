import { parsePosts } from './parse.js';
import { saveJson } from './save.js';

const url = 'https://search.naver.com/search.naver?ssc=tab.blog.all&sm=tab_jum&query=dd';

console.time('정적 크롤링');
try {
  const res = await fetch(url); // 서버가 보낸 HTML 받기
  if (!res.ok) throw new Error(`응답 ${res.status}`);
  const html = await res.text();

  const posts = parsePosts(html); // HTML에서 글 고르기
  await saveJson('data/blog-static.json', posts);
  console.log(`글 ${posts.length}개 → data/blog-static.json`);
} catch (err) {
  console.error('크롤링 실패 :', err.message);
}
console.timeEnd('정적 크롤링');
