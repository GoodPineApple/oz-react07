// models.ts — 표 users · posts를 모델 User · Post로
// 칸은 DAY 44 blog_users.sql · DAY 55 auth.sql · DAY 56 cover.sql의 열과 같은 모양
import { DataTypes } from 'sequelize';
import type {
  Model, InferAttributes, InferCreationAttributes, NonAttribute,
} from 'sequelize';
import { sequelize } from './db.ts';

// 사람 한 명 — users 표의 한 행과 같은 모양
export interface UserModel extends Model<
  InferAttributes<UserModel>,          // 읽을 때의 모양 — 아래 칸 모두
  InferCreationAttributes<UserModel>   // create에 주는 모양
> {
  id: number;
  email: string;
  name: string;
  password_hash: string | null;        // bcrypt 해시 — 가입하지 않은 사람은 NULL
  Posts?: NonAttribute<PostModel[]>;   // include로 함께 읽은 글 — 표의 열이 아님
}

// 글 한 편 — posts 표의 한 행과 같은 모양
export interface PostModel extends Model<
  InferAttributes<PostModel>,
  InferCreationAttributes<PostModel>
> {
  id: number;
  slug: string;
  title: string;
  date: string;              // DATE 열 — '2026-11-14' 같은 글자
  summary: string;
  cover_url: string | null;  // 대표 그림 주소 — 그림을 올리기 전에는 NULL (DAY56)
  user_id: number | null;    // 외래키 — 글쓴이의 id, 비어 있을 수 있음
  User?: NonAttribute<UserModel>;      // include로 함께 읽은 글쓴이
}

// users 표 — 한 줄이 한 사람
export const User = sequelize.define<UserModel>('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  name: { type: DataTypes.STRING(20), allowNull: false },
  password_hash: { type: DataTypes.STRING(60) }, // bcrypt 해시 (DAY55)
}, { tableName: 'users', timestamps: false });

// posts 표 — 한 줄이 글 한 편
export const Post = sequelize.define<PostModel>('Post', {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  slug: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  title: { type: DataTypes.STRING(100), allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  summary: { type: DataTypes.STRING(300), allowNull: false },
  cover_url: { type: DataTypes.STRING(200) },               // 대표 그림 주소 (DAY56)
  user_id: { type: DataTypes.INTEGER, allowNull: true },   // 아래 관계가 users.id를 가리키게 함
}, { tableName: 'posts', timestamps: false });

// 1 : N — 한 사람이 글 여럿, 글 하나는 한 사람의 것 (posts.user_id → users.id)
User.hasMany(Post, { foreignKey: 'user_id' });
Post.belongsTo(User, { foreignKey: 'user_id' });
