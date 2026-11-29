-- study_blog.sql — 공부 노트(DAY 42 study-blog)의 글 셋을 MySQL 표 셋에 담기
-- 글 하나(posts)에 소제목 여럿(sections) · 참고 문서 여럿(sources) — 1 : N

CREATE DATABASE study_blog;
USE study_blog;

-- 글 — 한 줄(행)이 글 한 편
CREATE TABLE posts (
  id INT PRIMARY KEY,               -- 기본키 : 글마다 다른 번호
  slug VARCHAR(50) NOT NULL UNIQUE, -- 주소에 쓰는 이름
  title VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  summary VARCHAR(300) NOT NULL
);

-- 글 안의 소제목 — post_id로 어느 글의 것인지 가리킴
CREATE TABLE sections (
  id INT PRIMARY KEY AUTO_INCREMENT,
  post_id INT NOT NULL,             -- 외래키 : posts의 id
  heading VARCHAR(100) NOT NULL,
  body TEXT NOT NULL,
  FOREIGN KEY (post_id) REFERENCES posts (id)
);

-- 함께 읽은 문서 — 이것도 post_id로 글을 가리킴
CREATE TABLE sources (
  id INT PRIMARY KEY AUTO_INCREMENT,
  post_id INT NOT NULL,             -- 외래키 : posts의 id
  name VARCHAR(100) NOT NULL,
  url VARCHAR(200) NOT NULL,
  FOREIGN KEY (post_id) REFERENCES posts (id)
);

INSERT INTO posts (id, slug, title, date, summary) VALUES
  (1, 'use-state', 'useState — 바뀌는 값을 기억하는 훅', '2026-10-01',
   'useState는 다시 그려도 값을 기억하고, set 함수로 값을 바꾸면 화면을 다시 그리게 하는 React 훅입니다.'),
  (2, 'use-effect', 'useEffect — 그린 뒤에 할 일', '2026-10-02',
   'useEffect는 화면을 그린 뒤에 할 일을 적는 React 훅이고, 의존성 배열로 언제 다시 실행할지 정합니다.'),
  (3, 'custom-hook', '커스텀 훅 — 되풀이되는 로직을 함수로', '2026-10-11',
   '커스텀 훅은 이름이 use로 시작하고 안에서 다른 훅을 부르는 함수로, 여러 컴포넌트에 되풀이되는 로직을 나눠 씁니다.');

INSERT INTO sections (post_id, heading, body) VALUES
  (1, '언제 쓰나',
   '누를 때마다 늘어나는 숫자, 입력 칸의 글처럼 화면에 보이면서 바뀌는 값에 씁니다. 그냥 변수는 다시 그릴 때 처음 값으로 돌아가고, 바꿔도 화면이 다시 그려지지 않습니다.'),
  (1, '쓰는 법',
   'const [count, setCount] = useState(0)처럼 씁니다. 첫째는 지금 값, 둘째는 값을 바꾸는 함수입니다. 이전 값으로 계산할 때는 setCount((prev) => prev + 1)처럼 업데이트 함수를 넘깁니다.'),
  (2, '의존성 배열',
   '빈 배열이면 처음 그린 뒤 한 번, [count]이면 count가 바뀔 때마다, 배열을 빼면 그릴 때마다 실행됩니다.'),
  (2, '정리 함수',
   'Effect가 돌려주는 함수는 다음 실행 전이나 컴포넌트가 사라질 때 불립니다. 타이머를 멈추거나 늦게 온 응답을 버릴 때 씁니다.'),
  (3, '규칙',
   '이름은 use 뒤에 대문자로 시작하고, 훅은 컴포넌트나 커스텀 훅의 맨 위에서만 부릅니다.'),
  (3, 'state는 따로',
   '같은 훅을 두 컴포넌트가 불러도 state는 각자 따로 가집니다. 나눠 쓰는 것은 state가 아니라 로직입니다.');

INSERT INTO sources (post_id, name, url) VALUES
  (1, 'React 문서 — useState', 'https://ko.react.dev/reference/react/useState'),
  (2, 'React 문서 — useEffect', 'https://ko.react.dev/reference/react/useEffect'),
  (3, 'React 문서 — 커스텀 Hook으로 로직 재사용하기', 'https://ko.react.dev/learn/reusing-logic-with-custom-hooks');
