import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { assistantApi } from './server/assistant-api.js'

export default defineConfig({
  base: '/facultyai/',
  plugins: [react(), assistantApi()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
})
