// raw.ts — ORM 없이 SQL 글자를 직접 보내기 (mysql2)
import mysql from 'mysql2/promise';
import { env } from './env.ts';

const conn = await mysql.createConnection({
  host: env('DB_HOST'),
  port: Number(env('DB_PORT')),
  user: env('DB_USER'),
  password: env('DB_PASSWORD'),
  database: env('DB_NAME'),
  ssl: env('DB_SSL') === 'true' ? { minVersion: 'TLSv1.2' } : undefined,
});

const [rows] = await conn.query(
  'SELECT id, title FROM posts WHERE user_id = ?',
  [1],
);
console.log(rows);

await conn.end();
