import { useState } from "react";
import { updateTitle } from "./api.ts";
import type { Post } from "./types.ts";

// 이 컴포넌트가 받는 props — 글 하나와 고친 글을 App에 알리는 함수
interface PostItemProps {
  post: Post;
  onSaved: (saved: Post) => void;
}

// 글 하나 — 제목 · 날짜 · 요약, 「제목 고치기」로 PATCH를 보냄
function PostItem({ post, onSaved }: PostItemProps) {
  const [editing, setEditing] = useState(false); // 고치는 중인지
  const [draft, setDraft] = useState(""); // 고치는 칸의 글자
  const [message, setMessage] = useState("");

  function startEdit() {
    setDraft(post.title);
    setEditing(true);
  }

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const saved = await updateTitle(post.slug, draft); // 서버가 돌려준 고친 글
      onSaved(saved);
      setEditing(false);
      setMessage("");
    } catch (error) {
      if (error instanceof Error) setMessage(`고치지 못했습니다 — ${error.message}`);
    }
  }

  return (
    <li className="post">
      {editing ? (
        <form className="edit" onSubmit={handleSave}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} required />
          <button>저장</button>
          <button type="button" onClick={() => setEditing(false)}>
            취소
          </button>
        </form>
      ) : (
        <h2>{post.title}</h2>
      )}
      <p className="meta">
        {post.date} · {post.slug}
      </p>
      <p>{post.summary}</p>
      {!editing && <button onClick={startEdit}>제목 고치기</button>}
      {message && <p className="notice">{message}</p>}
    </li>
  );
}

export default PostItem;
