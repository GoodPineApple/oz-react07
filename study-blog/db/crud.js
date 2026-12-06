// crud.js — MongoDB Atlas에서 글 문서를 읽고 · 넣고 · 고치고 · 지우기 (DAY 46)
// Compass로 Atlas 클러스터에 접속한 뒤 >_ Open MongoDB shell에서 한 묶음(①~⑧)씩 붙여 넣고 Enter를 칩니다.
// ①은 처음 한 번만 넣습니다 — 다시 넣으면 같은 글이 _id만 다른 문서로 또 생깁니다.

use study_blog

// ① 넣기(여럿) — DAY 43 posts.json의 글 세 편
db.posts.insertMany([
  {
    id: 1,
    slug: "use-state",
    title: "useState — 바뀌는 값을 기억하는 훅",
    date: "2026-10-01",
    summary: "useState는 다시 그려도 값을 기억하고, set 함수로 값을 바꾸면 화면을 다시 그리게 하는 React 훅입니다.",
    sections: [
      {
        heading: "언제 쓰나",
        body: "누를 때마다 늘어나는 숫자, 입력 칸의 글처럼 화면에 보이면서 바뀌는 값에 씁니다. 그냥 변수는 다시 그릴 때 처음 값으로 돌아가고, 바꿔도 화면이 다시 그려지지 않습니다."
      },
      {
        heading: "쓰는 법",
        body: "const [count, setCount] = useState(0)처럼 씁니다. 첫째는 지금 값, 둘째는 값을 바꾸는 함수입니다. 이전 값으로 계산할 때는 setCount((prev) => prev + 1)처럼 업데이트 함수를 넘깁니다."
      }
    ],
    sources: [
      {
        name: "React 문서 — useState",
        url: "https://ko.react.dev/reference/react/useState"
      }
    ]
  },
  {
    id: 2,
    slug: "use-effect",
    title: "useEffect — 그린 뒤에 할 일",
    date: "2026-10-02",
    summary: "useEffect는 화면을 그린 뒤에 할 일을 적는 React 훅이고, 의존성 배열로 언제 다시 실행할지 정합니다.",
    sections: [
      {
        heading: "의존성 배열",
        body: "빈 배열이면 처음 그린 뒤 한 번, [count]이면 count가 바뀔 때마다, 배열을 빼면 그릴 때마다 실행됩니다."
      },
      {
        heading: "정리 함수",
        body: "Effect가 돌려주는 함수는 다음 실행 전이나 컴포넌트가 사라질 때 불립니다. 타이머를 멈추거나 늦게 온 응답을 버릴 때 씁니다."
      }
    ],
    sources: [
      {
        name: "React 문서 — useEffect",
        url: "https://ko.react.dev/reference/react/useEffect"
      }
    ]
  },
  {
    id: 3,
    slug: "custom-hook",
    title: "커스텀 훅 — 되풀이되는 로직을 함수로",
    date: "2026-10-11",
    summary: "커스텀 훅은 이름이 use로 시작하고 안에서 다른 훅을 부르는 함수로, 여러 컴포넌트에 되풀이되는 로직을 나눠 씁니다.",
    sections: [
      {
        heading: "규칙",
        body: "이름은 use 뒤에 대문자로 시작하고, 훅은 컴포넌트나 커스텀 훅의 맨 위에서만 부릅니다."
      },
      {
        heading: "state는 따로",
        body: "같은 훅을 두 컴포넌트가 불러도 state는 각자 따로 가집니다. 나눠 쓰는 것은 state가 아니라 로직입니다."
      }
    ],
    sources: [
      {
        name: "React 문서 — 커스텀 Hook으로 로직 재사용하기",
        url: "https://ko.react.dev/learn/reusing-logic-with-custom-hooks"
      }
    ]
  }
])

// ② 넣기(하나) — 넷째 글 : sections · sources 없이 tags를 가진 문서
db.posts.insertOne({
  id: 4,
  slug: "context-api",
  title: "Context API — 함께 쓰는 값",
  date: "2026-11-14",
  summary: "props 없이 여러 컴포넌트가 같은 값을 꺼내 씁니다.",
  tags: ["React", "전역 상태"]
})

// ③ 읽기 — 모두 · 하나 · 필요한 필드만
db.posts.find()
db.posts.findOne({ slug: "use-state" })
db.posts.find({}, { title: 1, _id: 0 })

// ④ 조건으로 읽기 — 비교 · 여럿 중 하나 · 그리고 · 또는 · 문서 안의 필드
db.posts.find({ date: { $gte: "2026-10-02" } }, { title: 1, _id: 0 })
db.posts.find({ slug: { $in: ["use-state", "custom-hook"] } }, { title: 1, _id: 0 })
db.posts.find({ date: { $gte: "2026-10-02", $lt: "2026-11-01" } }, { title: 1, _id: 0 })
db.posts.find({ $or: [{ slug: "use-state" }, { tags: "React" }] }, { title: 1, _id: 0 })
db.posts.find({ "sections.heading": "정리 함수" }, { title: 1, _id: 0 })

// ⑤ 고치기 — $set으로 넷째 글의 제목만
db.posts.updateOne(
  { slug: "context-api" },
  { $set: { title: "Context API — 전역 상태" } }
)

// ⑥ 댓글을 글 안에 담기 — $push로 comments 배열에 하나 더함
db.posts.updateOne(
  { slug: "use-state" },
  { $push: { comments: { name: "이바다", text: "업데이트 함수 쓰는 법이 도움이 됐어요" } } }
)

// ⑦ 댓글을 따로 모으기 — comments 컬렉션, postId로 글의 id를 가리킴
db.comments.insertMany([
  { postId: 2, name: "김하늘", text: "정리 함수가 언제 불리는지 알게 됐어요" },
  { postId: 2, name: "박별", text: "의존성 배열 예시가 더 있으면 좋겠어요" }
])
db.comments.find({ postId: 2 })

// ⑧ 지우기 — 넷째 글을 지우고 남은 글 수
db.posts.deleteOne({ slug: "context-api" })
db.posts.countDocuments({})
