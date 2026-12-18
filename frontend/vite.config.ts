import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET } = loadEnv(mode, process.cwd(), 'API_')
  const backend = {
    target: API_PROXY_TARGET || 'http://127.0.0.1:5113',
    changeOrigin: true,
    secure: false,
  }
  const proxy = { '/api': backend, '/auth': backend, '/images': backend }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})
