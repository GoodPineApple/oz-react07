// errors.js — 오류 응답에 쓰는 함수 (DAY57)

// ① 상태 코드를 붙인 오류 — throw httpError(404, '글을 찾을 수 없습니다')
export function httpError(status, message) {
  const error = new Error(message);
  error.status = status; // 오류 처리 미들웨어(app.js ⑦)가 이 상태 코드로 응답
  return error;
}

// ② 패키지가 만든 오류를 우리 오류로 — 상태 코드와 한국어 메시지 (그 밖의 오류는 그대로)
export function toHttpError(err) {
  // express.json의 오류 — err.type으로 나눔
  if (err.type === 'entity.parse.failed') return httpError(400, 'JSON 형식이 올바르지 않습니다');
  if (err.type === 'entity.too.large') return httpError(413, '본문이 너무 큽니다');
  if (err.type) return httpError(err.status, '요청 본문을 읽을 수 없습니다');
  // multer의 오류 — err.code로 나눔 (MulterError에는 status가 없음)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') return httpError(413, '파일이 너무 큽니다');
    if (err.code === 'LIMIT_UNEXPECTED_FILE') return httpError(400, '받을 수 없는 파일 필드입니다');
    return httpError(400, '파일 요청을 읽을 수 없습니다');
  }
  return err;
}
