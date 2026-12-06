// raw.js — ORM 없이 SQL 글자를 직접 보내기 (mysql2)
import mysql from 'mysql2/promise';

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2' } : null,
});

const [rows] = await conn.query(
  'SELECT id, title FROM posts WHERE user_id = ?',
  [1],
);
console.log(rows);

await conn.end();
