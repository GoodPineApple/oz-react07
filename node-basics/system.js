// system.js — 이 코드가 돌아가는 컴퓨터의 정보 (os 모듈)
import os from 'node:os';

const GB = 1024 * 1024 * 1024;
console.log('운영체제 :', os.type(), os.platform(), os.arch());
console.log('CPU 코어 :', os.cpus().length);
console.log('전체 메모리 :', Math.round(os.totalmem() / GB), 'GB');
console.log('줄바꿈 문자 :', JSON.stringify(os.EOL));
