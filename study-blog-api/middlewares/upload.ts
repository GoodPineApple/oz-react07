// middlewares/upload.ts — 파일 받기 미들웨어 (DAY56)
// multipart/form-data의 그림 파일을 uploads 폴더에 저장 — upload.single('필드 이름')
import path from 'node:path';
import multer from 'multer';
import type { FileFilterCallback } from 'multer';
import type { Request } from 'express';

// ① 저장할 곳과 이름 — 이름은 서버가 정함 (UUID + 확장자, 원래 이름은 쓰지 않음)
const storage = multer.diskStorage({
  destination: 'uploads', // 프로젝트 폴더의 uploads — 없으면 multer가 만듦
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase(); // '.png'
    cb(null, crypto.randomUUID() + ext);
  },
});

// ② 받을 확장자 — png · jpg · jpeg만, 그 밖은 400
const IMAGE_EXTS = ['.png', '.jpg', '.jpeg'];

// 상태 코드를 붙인 오류의 모양 — app.ts ⑦이 이 status로 응답
interface HttpError extends Error {
  status?: number;
}

function fileFilter(req: Request, file: Express.Multer.File, cb: FileFilterCallback) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!IMAGE_EXTS.includes(ext)) {
    const error: HttpError = new Error('png · jpg 그림만 올릴 수 있습니다');
    error.status = 400; // 오류 처리 미들웨어가 이 상태 코드로 응답
    return cb(error);
  }
  cb(null, true); // 받음
}

// ③ 크기 제한 — 파일마다 1MB(1024 × 1024바이트)까지, 넘으면 multer의 오류
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 },
});

export default upload;
