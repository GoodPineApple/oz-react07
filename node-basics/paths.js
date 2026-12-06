// paths.js — 경로를 다루는 path 모듈
import path from 'node:path';

const postsPath = path.join('data', 'posts.json');
console.log(postsPath);                   // 이 컴퓨터의 구분 문자로 이음
console.log(path.basename(postsPath));    // 파일 이름
console.log(path.extname(postsPath));     // 확장자
console.log(path.dirname(postsPath));     // 폴더
console.log(path.win32.join('data', 'posts.json'));   // Windows 방식으로 이음
