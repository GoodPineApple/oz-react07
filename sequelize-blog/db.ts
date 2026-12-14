// db.ts — Sequelize로 MySQL에 연결 (DAY 44의 study_blog)
import { Sequelize } from 'sequelize';
import { env } from './env.ts';

export const sequelize = new Sequelize(
  env('DB_NAME'),       // 데이터베이스 이름
  env('DB_USER'),       // 아이디
  env('DB_PASSWORD'),   // 비밀번호
  {
    host: env('DB_HOST'),
    port: Number(env('DB_PORT')),
    dialect: 'mysql',        // 어느 DB의 SQL로 옮길지
    dialectOptions: {
      // DB_SSL이 true면 TLS(암호화한 연결)로
      ssl: env('DB_SSL') === 'true'
        ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
        : undefined,
    },
  },
);
