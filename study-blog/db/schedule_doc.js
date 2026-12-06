// schedule_doc.js — 같은 일정 관리를 MongoDB 문서로 설계하기 (DAY 47)
// Compass로 내 Atlas 클러스터에 접속한 뒤 >_ Open MongoDB shell에서
// 한 묶음(①~⑥)씩 붙여 넣습니다. ① ②는 처음 한 번만 넣습니다.

use schedule_app

// ① 회원 — users 컬렉션 (MySQL의 users와 같은 값, _id는 회원 번호)
//    문서마다 생성 · 수정 기록 넷 — 가입은 생성자를 비움(null)
db.users.insertMany([
  { _id: 1, email: "sky@example.com", name: "김하늘",
    createdAt: new Date(), createdBy: null, updatedAt: new Date(), updatedBy: null },
  { _id: 2, email: "sea@example.com", name: "이바다",
    createdAt: new Date(), createdBy: null, updatedAt: new Date(), updatedBy: null },
  { _id: 3, email: "star@example.com", name: "박별",
    createdAt: new Date(), createdBy: null, updatedAt: new Date(), updatedBy: null }
])

// ② 일정 — 참석은 일정 문서 안의 배열에 담고(회원 번호와 응답),
//    만든 사람은 번호와 이름을 함께 담음(목록에 이름을 바로 보이려고 둔 사본)
db.schedules.insertMany([
  { _id: 1, title: "주간 회의", date: "2026-12-01",
    start: "10:00", end: "11:00",
    owner: { userId: 1, name: "김하늘" },
    members: [ { userId: 2, response: "참석" },
               { userId: 3, response: "대기" } ],
    createdAt: new Date(), createdBy: 1, updatedAt: new Date(), updatedBy: 1 },
  { _id: 2, title: "React 스터디", date: "2026-12-02",
    start: "19:00", end: "21:00",
    owner: { userId: 1, name: "김하늘" },
    members: [ { userId: 2, response: "참석" } ],
    createdAt: new Date(), createdBy: 1, updatedAt: new Date(), updatedBy: 1 },
  { _id: 3, title: "디자인 리뷰", date: "2026-12-03",
    start: "14:00", end: "15:00",
    owner: { userId: 2, name: "이바다" },
    members: [ { userId: 1, response: "참석" },
               { userId: 3, response: "불참" } ],
    createdAt: new Date(), createdBy: 2, updatedAt: new Date(), updatedBy: 2 }
])

// ③ 박별(3번)이 초대된 일정 — 배열 안 문서의 필드로 찾기
db.schedules.find({ "members.userId": 3 }, { title: 1, _id: 0 })

// ④ 1번 일정의 참석자 이름 — 담아 둔 회원 번호로 users에서 한 번 더 찾기
db.users.find({ _id: { $in: [2, 3] } }, { name: 1, _id: 0 })

// ⑤ 참석자 더하기 — 일정 문서 하나만 고치므로 한 번에 됨
db.schedules.updateOne(
  { _id: 2 },
  { $push: { members: { userId: 3, response: "대기" } } }
)

// ⑥ 이름 바꾸기 — users와, 이름 사본을 담은 일정들을 함께 고치는 트랜잭션
session = db.getMongo().startSession()
app = session.getDatabase("schedule_app")
session.startTransaction()
try {
  app.users.updateOne({ _id: 1 }, { $set: { name: "하늘" } })
  app.schedules.updateMany({ "owner.userId": 1 },
                           { $set: { "owner.name": "하늘" } })
} catch (error) {
  session.abortTransaction()
  throw error
}
session.commitTransaction()
session.endSession()
