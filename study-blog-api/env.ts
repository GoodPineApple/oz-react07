// env.ts — .env에 적은 값 꺼내기
// process.env의 값은 string | undefined
// 없으면 이름을 알려 주고 멈춤
export function env(name: string): string {
  const value = process.env[name];
  if (value === undefined) {
    throw new Error(`.env에서 ${name} 값을 찾지 못함`);
  }
  return value;
}
