// models.ts — 글쓴이 · 글 문서의 모양을 interface와 스키마로
// 필드는 DAY 46 posts 문서와 같음
import mongoose from 'mongoose';

// 글쓴이 문서의 모양 — 컬렉션 users
export interface IUser {
  email: string;
  name: string;
}

// 글 문서의 모양 — 컬렉션 posts
export interface IPost {
  id?: number;                       // 글 번호 (DAY 46 문서의 id)
  slug: string;
  title: string;
  date?: string;                     // "2026-10-01" — DAY 46처럼 글자로
  summary?: string;
  sections: { heading?: string; body?: string }[];   // 문서 안의 배열
  sources: { name?: string; url?: string }[];
  tags: string[];
  comments: { name?: string; text?: string }[];
  author?: mongoose.Types.ObjectId;  // 글쓴이 문서의 _id
}

// 스키마 — 실행할 때 Mongoose가 문서를 검사하는 규칙 (interface와 같은 모양으로)
const userSchema = new mongoose.Schema<IUser>({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
});

const postSchema = new mongoose.Schema<IPost>({
  id: Number,
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  date: String,
  summary: String,
  sections: [{ heading: String, body: String }],
  sources: [{ name: String, url: String }],
  tags: [String],
  comments: [{ name: String, text: String }],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

export const User = mongoose.model<IUser>('User', userSchema);
export const Post = mongoose.model<IPost>('Post', postSchema);
