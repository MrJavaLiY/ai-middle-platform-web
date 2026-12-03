import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    proxy: {
      '/yx-ai-middle-platform': {
        target: 'http://192.168.227.254:8111',
        changeOrigin: true
      }
    }
  }
})
