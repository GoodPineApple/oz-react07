import puppeteer from 'puppeteer';
import { parsePosts } from './parse.js';
import { saveJson } from './save.js';

const url = 'https://search.naver.com/search.naver?ssc=tab.blog.all&sm=tab_jum&query=dd';
const ITEM = '[data-template-id="ugcItem"]';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

console.time('동적 크롤링');
const browser = await puppeteer.launch(); // 화면 없는 크롬
try {
  const page = await browser.newPage();
  const count = () => page.$$eval(ITEM, (els) => els.length);

  await page.goto(url, { waitUntil: 'networkidle2' });
  console.log(`처음 — 글 ${await count()}개`);

  for (let i = 1; i <= 3; i++) {
    const before = await count();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(
      (sel, n) => document.querySelectorAll(sel).length > n, {}, ITEM, before);
    console.log(`스크롤 ${i} — 글 ${await count()}개`);
    await sleep(1000); // 다음 스크롤까지 1초 쉬기
  }

  const posts = parsePosts(await page.content()); // 지금 화면의 HTML에서 고르기
  await saveJson('data/blog-dynamic.json', posts);
  console.log(`글 ${posts.length}개 → data/blog-dynamic.json`);
} catch (err) {
  console.error('크롤링 실패 :', err.message);
} finally {
  await browser.close();
}
console.timeEnd('동적 크롤링');
