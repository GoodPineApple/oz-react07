// 글 한 편의 모양 — 서버가 JSON으로 보내는 글에서 화면이 쓰는 칸
// (DAY 53 study-blog-api · DAY 54 study-blog-mongo 모두 이 네 칸을 보냄)
export interface Post {
  slug: string;
  title: string;
  date: string;
  summary: string;
}
