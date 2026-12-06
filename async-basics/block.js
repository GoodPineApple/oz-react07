// block.js — 오래 걸리는 동기 코드는 이벤트 루프를 막음
const start = Date.now();
setTimeout(() => {
  console.log(`타이머 — ${Date.now() - start}ms 뒤에 실행 (100ms로 예약)`);
}, 100);

while (Date.now() - start < 1000) {
  // 1초 동안 붙잡고 있기 — 그동안 다른 일은 하나도 못 함
}
console.log('반복 끝');
