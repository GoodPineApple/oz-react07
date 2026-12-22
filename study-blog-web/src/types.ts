// 글 한 편의 모양 — 서버(study-blog-api)가 JSON으로 보내는 글에서 화면이 쓰는 칸
export interface Post {
  slug: string;
  title: string;
  date: string; // '2026-11-14' 같은 글자
  summary: string;
  User: { name: string } | null; // include로 함께 받은 글쓴이 — 글쓴이가 없는 글이면 null
}
