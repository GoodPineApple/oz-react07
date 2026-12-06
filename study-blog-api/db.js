// db.js — Sequelize로 MySQL에 연결 (DAY 44의 study_blog)
import { Sequelize } from 'sequelize';

export const sequelize = new Sequelize(
  process.env.DB_NAME,       // 데이터베이스 이름
  process.env.DB_USER,       // 아이디
  process.env.DB_PASSWORD,   // 비밀번호
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    dialect: 'mysql',        // 어느 DB의 SQL로 옮길지
    dialectOptions: {
      // DB_SSL이 true면 TLS(암호화한 연결)로 — TiDB Cloud는 TLS로만 붙음
      ssl: process.env.DB_SSL === 'true'
        ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
        : null,
    },
  },
);
