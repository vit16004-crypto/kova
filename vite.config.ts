import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // относительные пути — работает и на корне домена, и на github.io/kova/
  base: './',
  plugins: [react()],
})
