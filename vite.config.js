import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000,
    proxy: {
      '/yx-ai-middle-platform': {
        target: 'http://192.168.224.80:8111',
        changeOrigin: true
      }
    }
  }
})
