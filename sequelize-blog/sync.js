// sync.js — 모델에 맞는 표 만들기 (있으면 그대로)
import { sequelize } from './db.js';
import './models.js';

await sequelize.authenticate();   // 연결 확인
console.log('연결됨');

await sequelize.sync();           // 없는 표만 만듦
console.log('모델과 표 맞춤');

await sequelize.close();
