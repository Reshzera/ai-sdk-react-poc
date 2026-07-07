import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  envPrefix: ['VITE_', 'API_'],
  plugins: [react()],
  server: {
    proxy: {
      '/agent': 'http://localhost:3000',
    },
  },
})
