import { useEffect, useState } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";

// 주소 / — 글 목록 : API 서버의 GET /posts
function PostsPage() {
  const [posts, setPosts] = useState(null); // 아직 받지 않았으면 null
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadPosts() {
      try {
        const response = await fetch(`${API_URL}/posts`);
        const body = await response.json(); // 성공은 { data }, 실패는 { error: { message } }
        if (!response.ok) throw new Error(body.error.message);
        setPosts(body.data);
      } catch (error) {
        setMessage(`글 목록을 받지 못했습니다 (${error.message})`);
      }
    }
    loadPosts();
  }, []);

  if (message) return <p className="notice">{message}</p>;
  if (!posts) return <p>불러오는 중…</p>;

  return (
    <section>
      <h1>글 목록 ({posts.length}편)</h1>
      <ul className="post-list">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link to={`/posts/${post.slug}`}>{post.title}</Link>
            <p className="meta">
              {post.date} · {post.User.name}
            </p>
            <p>{post.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default PostsPage;
