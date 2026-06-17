import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '/test-game-neuro-web/',
  plugins: [vue()],
})
