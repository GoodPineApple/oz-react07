// models.ts — 글쓴이 · 글 · 댓글 문서의 모양을 interface와 스키마로 (DAY54 — 댓글은 comments 컬렉션에 따로)
import mongoose from 'mongoose';

// 글쓴이 문서의 모양 — 컬렉션 users
export interface IUser {
  email: string;
  name: string;
}

// 글 문서의 모양 — 컬렉션 posts (소제목 · 참고 문서는 글과 함께 읽으므로 글 안에 담음)
export interface IPost {
  slug: string;
  title: string;
  date: string;                      // "2026-10-01" — DAY 46처럼 글자로
  summary: string;
  sections: { heading?: string; body?: string }[];   // 문서 안의 배열 — 담기
  sources: { name?: string; url?: string }[];
  tags: string[];                    // 조건 검색에 씀 — ?tag=Hook
  author?: mongoose.Types.ObjectId;  // 글쓴이 문서의 _id
}

// 댓글 문서의 모양 — 컬렉션 comments (끝없이 늘 수 있으므로 글과 따로 두고 글을 가리킴)
export interface IComment {
  post: mongoose.Types.ObjectId;     // 어느 글의 댓글인지 — 글 문서의 _id
  name: string;
  text: string;
}

// 스키마 — 실행할 때 Mongoose가 문서를 검사하는 규칙 (interface와 같은 모양으로)
const userSchema = new mongoose.Schema<IUser>({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
});

const postSchema = new mongoose.Schema<IPost>({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  date: { type: String, required: true },
  summary: { type: String, required: true },
  sections: [{ heading: String, body: String }],
  sources: [{ name: String, url: String }],
  tags: [String],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const commentSchema = new mongoose.Schema<IComment>({
  // 글마다 찾으므로 인덱스(DAY 45)
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
  name: { type: String, required: true },
  text: { type: String, required: true },
});

export const User = mongoose.model<IUser>('User', userSchema);
export const Post = mongoose.model<IPost>('Post', postSchema);
export const Comment = mongoose.model<IComment>('Comment', commentSchema);
