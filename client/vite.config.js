import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const api = env.API_PROXY || 'http://localhost:3000'
  const chat = env.CHAT_PROXY || 'http://localhost:3002'
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/messages': chat,
        '/api': api,
        '/auth': api,
        '/socket.io': { target: chat, ws: true }
      }
    }
  }
})
