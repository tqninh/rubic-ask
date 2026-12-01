import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/rubic-ask/',
  plugins: [react()],
  optimizeDeps: {
    include: ['cubejs'],
  },
  build: {
    commonjsOptions: {
      include: [/cubejs/, /node_modules/],
    },
  },
})
