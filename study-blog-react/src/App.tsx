import { useEffect, useState } from "react";
import { getPosts } from "./api.ts";
import type { Post } from "./types.ts";
import PostItem from "./PostItem.tsx";

function App() {
  const [posts, setPosts] = useState<Post[] | null>(null); // 받은 글 목록 (받기 전에는 null)
  const [word, setWord] = useState(""); // 검색 칸에 친 글자
  const [q, setQ] = useState(""); // 검색 단추로 보낸 검색어
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadPosts() {
      try {
        setPosts(await getPosts(q));
        setMessage("");
      } catch (error) {
        // catch의 error는 unknown — Error인지 확인한 뒤 message를 씀
        if (error instanceof Error) setMessage(`글 목록을 받지 못했습니다 — ${error.message}`);
      }
    }
    loadPosts();
  }, [q]); // 검색어가 바뀌면 다시 받음

  function handleSearch(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); // 페이지를 새로 열지 않음
    setQ(word.trim());
  }

  // 서버가 돌려준 고친 글로 목록의 그 글만 바꿈
  function handleSaved(saved: Post) {
    if (!posts) return; // 목록을 받기 전(null)에는 바꿀 글이 없음
    setPosts(posts.map((post) => (post.slug === saved.slug ? saved : post)));
  }

  return (
    <main className="main">
      <h1>공부 노트</h1>
      <form className="search" onSubmit={handleSearch}>
        <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="제목 검색" />
        <button>검색</button>
      </form>
      {message && <p className="notice">{message}</p>}
      {!posts && !message && <p>불러오는 중…</p>}
      {posts && (
        <ul className="post-list">
          {posts.map((post) => (
            <PostItem key={post.slug} post={post} onSaved={handleSaved} />
          ))}
        </ul>
      )}
    </main>
  );
}

export default App;
