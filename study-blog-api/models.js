// models.js — 표 users · posts를 모델 User · Post로 (DAY 44 · 55 · 56의 SQL과 같은 모양)
import { DataTypes } from 'sequelize';
import { sequelize } from './db.js';

// users 표 — 한 줄이 한 사람
export const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  name: { type: DataTypes.STRING(20), allowNull: false },
  password_hash: { type: DataTypes.STRING(60) }, // bcrypt 해시 (DAY55)
}, { tableName: 'users', timestamps: false });

// posts 표 — 한 줄이 글 한 편
export const Post = sequelize.define('Post', {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  slug: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  title: { type: DataTypes.STRING(100), allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  summary: { type: DataTypes.STRING(300), allowNull: false },
  cover_url: { type: DataTypes.STRING(200) }, // 대표 그림 주소 (DAY56)
}, { tableName: 'posts', timestamps: false });

// 1 : N — 한 사람이 글 여럿, 글 하나는 한 사람의 것 (posts.user_id → users.id)
User.hasMany(Post, { foreignKey: 'user_id' });
Post.belongsTo(User, { foreignKey: 'user_id' });
