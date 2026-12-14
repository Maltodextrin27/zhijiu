import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command: _command, mode: _mode }) => {
  return {
    base: '/zhijiu/',
    plugins: [react(), tailwindcss()],
  }
})
