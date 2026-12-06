// hello.js — 브라우저 밖에서 실행하는 JavaScript
console.log('Hello, Node.js!');

// 브라우저가 주는 객체 — Node.js에는 없음
console.log(typeof window, typeof document);

// 어디서나 있는 전역 객체와, Node.js가 주는 process
console.log(typeof globalThis, typeof process);
console.log(process.version, process.platform);
