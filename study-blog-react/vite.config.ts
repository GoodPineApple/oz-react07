import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 서버의 cors가 허락한 출처(http://localhost:3000)에서 열기 — 3000을 쓰는 중이면 멈춤
  server: { port: 3000, strictPort: true },
})
