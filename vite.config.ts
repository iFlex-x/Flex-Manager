import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// در حالت build مسیر پایه برای GitHub Pages پروژه‌ای ست می‌شود؛
// در حالت dev روی ریشه کار می‌کند.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Flex-Manager/' : '/',
  plugins: [react()],
}))
