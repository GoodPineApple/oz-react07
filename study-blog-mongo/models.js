// models.js — 글쓴이 · 글 · 댓글 문서의 모양을 스키마로 (DAY54 — 댓글은 comments 컬렉션에 따로)
import mongoose from 'mongoose';

// 글쓴이 — 컬렉션 users
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
});

// 글 — 컬렉션 posts (소제목 · 참고 문서는 글과 함께 읽으므로 글 안에 담음)
const postSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  date: { type: String, required: true },           // "2026-10-01" — DAY 46처럼 글자로
  summary: { type: String, required: true },
  sections: [{ heading: String, body: String }],    // 문서 안의 배열 — 담기
  sources: [{ name: String, url: String }],
  tags: [String],                                   // 조건 검색에 씀 — ?tag=Hook
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },  // 글쓴이 문서의 _id
});

// 댓글 — 컬렉션 comments (끝없이 늘 수 있으므로 글과 따로 두고 글을 가리킴)
const commentSchema = new mongoose.Schema({
  // 어느 글의 댓글인지 — 글 문서의 _id, 글마다 찾으므로 인덱스(DAY 45)
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
  name: { type: String, required: true },
  text: { type: String, required: true },
});

export const User = mongoose.model('User', userSchema);
export const Post = mongoose.model('Post', postSchema);
export const Comment = mongoose.model('Comment', commentSchema);
