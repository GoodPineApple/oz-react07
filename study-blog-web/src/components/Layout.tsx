import { Link, Outlet } from "react-router";

function Layout() {
  return (
    <div className="app">
      <header className="header">
        <Link to="/" className="logo">
          공부 노트
        </Link>
      </header>
      <main className="main">
        {/* 주소에 맞는 페이지가 이 자리에 그려집니다 */}
        <Outlet />
      </main>
      <footer className="footer">글 데이터 : study-blog-api</footer>
    </div>
  );
}

export default Layout;
