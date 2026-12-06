import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

// 크롤링 결과를 JSON 파일로 저장 — 폴더가 없으면 만들고, 두 칸 들여쓰기로
export async function saveJson(file, data) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data, null, 2));
}
