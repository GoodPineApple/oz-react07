import { Routes, Route } from "react-router";
import Layout from "./components/Layout.jsx";
import PostsPage from "./pages/PostsPage.jsx";
import PostPage from "./pages/PostPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

function App() {
  return (
    <Routes>
      {/* 모든 페이지가 Layout(머리말 · 꼬리말) 안에 그려집니다 */}
      <Route element={<Layout />}>
        <Route index element={<PostsPage />} />
        <Route path="posts/:slug" element={<PostPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
