// models.js — 글쓴이 · 글 문서의 모양을 스키마로 (DAY 46 posts 문서와 같은 필드)
import mongoose from 'mongoose';

// 글쓴이 — 컬렉션 users
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
});

// 글 — 컬렉션 posts
const postSchema = new mongoose.Schema({
  id: Number,                                           // 글 번호 (DAY 46 문서의 id)
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  date: String,                                         // "2026-10-01" — DAY 46처럼 글자로
  summary: String,
  sections: [{ heading: String, body: String }],        // 문서 안의 배열
  sources: [{ name: String, url: String }],
  tags: [String],
  comments: [{ name: String, text: String }],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },  // 글쓴이 문서의 _id
});

export const User = mongoose.model('User', userSchema);
export const Post = mongoose.model('Post', postSchema);
