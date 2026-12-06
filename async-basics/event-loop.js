// event-loop.js — 찍히는 순서 : 동기 코드 → 마이크로태스크 → 타이머
console.log('1. 동기 코드 — 첫 줄');
setTimeout(() => console.log('4. 타이머 — setTimeout 0ms'), 0);
Promise.resolve().then(() => console.log('3. 마이크로태스크 — then'));
console.log('2. 동기 코드 — 끝 줄');
