import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { API_URL } from "../api.ts";
import type { Post } from "../types.ts";

// 주소 /posts/:slug — 글 하나 : API 서버의 GET /posts/:slug
function PostPage() {
  const { slug } = useParams(); // /posts/use-state이면 "use-state"
  const [post, setPost] = useState<Post | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadPost() {
      try {
        const response = await fetch(`${API_URL}/posts/${slug}`);
        const body = await response.json();
        if (!response.ok) throw new Error(body.error.message); // 없는 글이면 404
        setPost(body.data);
        setMessage("");
      } catch (error) {
        // catch의 error는 unknown — Error인지 확인한 뒤 message를 씀
        if (error instanceof Error) setMessage(error.message);
      }
    }
    loadPost();
  }, [slug]); // 주소의 slug가 바뀌면 다시 받음

  if (message) {
    return (
      <p className="notice">
        {message} <Link to="/">글 목록으로</Link>
      </p>
    );
  }
  if (!post) return <p>불러오는 중…</p>;

  return (
    <article>
      <p className="meta">
        {post.date} · {post.User?.name}
      </p>
      <h1>{post.title}</h1>
      <p>{post.summary}</p>
      <Link to="/">글 목록으로</Link>
    </article>
  );
}

export default PostPage;
