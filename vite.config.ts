import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/GeometricVision/',
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
})
