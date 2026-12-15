// src/api.ts — 공부 노트 API(Express 서버)에 요청하는 함수 (DAY 53 MySQL · DAY 54 MongoDB 같은 파일)
import type { Post } from "./types.ts";

const API = "http://localhost:8080"; // npm start로 켠 Express 서버

// 응답 본문 { data } · { error: { message } } — 성공이면 data, 실패면 message로 오류를 냄
// response.json()은 받은 JSON의 모양을 모름 — 받을 모양은 아래 함수의 Promise<…>에 적음
async function request(path: string, options?: RequestInit) {
  const response = await fetch(`${API}${path}`, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error.message);
  return body.data;
}

// 글 목록 — GET /posts, 제목 검색 — GET /posts?q=use
export function getPosts(q: string): Promise<Post[]> {
  return request(q ? `/posts?q=${encodeURIComponent(q)}` : "/posts");
}

// 제목 고치기 — PATCH /posts/use-state, 본문 {"title":"…"} (보낸 칸만 바뀜)
export function updateTitle(slug: string, title: string): Promise<Post> {
  return request(`/posts/${slug}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
}
