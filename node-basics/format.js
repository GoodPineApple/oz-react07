// format.js — 글 한 편을 한 줄 글자로 (내보내는 모듈)
import dayjs from 'dayjs';

export function formatPost(post) {
  const date = dayjs(post.date).format('YYYY년 M월 D일');
  return `${post.id}. ${post.title} (${date})`;
}
