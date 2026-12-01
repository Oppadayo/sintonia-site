import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The Sintonia download page. Netlify runs `npm run build` and publishes dist/.
export default defineConfig({
  base: './',
  plugins: [react()],
})
