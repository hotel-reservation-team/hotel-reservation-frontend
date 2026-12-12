
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const API_TARGET = 'https://hotel-room-reservation-system-laravel.onrender.com'

// https://vite.dev/config/
export default defineConfig({
  // `.env` is stored at the project root.
  envDir: '.',
  plugins: [vue(),
    tailwindcss()
  ],
  server: {
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        secure: true,
      },
    },
  },
  preview: {
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
