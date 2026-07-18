import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Configured to run on port 3000 to match backend's allowed origins in CORSMiddleware
    port: 3000,
    host: '127.0.0.1', // Force IPv4 to bypass EACCES errors on IPv6 loopback (::1)
  }
})
