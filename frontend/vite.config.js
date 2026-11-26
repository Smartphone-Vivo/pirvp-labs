import { globSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, normalizePath } from 'vite'

const labHtml = globSync('src/labs/Lab*/*.html', { cwd: import.meta.dirname })

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    proxy: { '/api': 'http://127.0.0.1:18080' },
  },
  build: {
    rolldownOptions: {
      input: ['index.html', ...labHtml].map((file) => normalizePath(resolve(import.meta.dirname, file))),
    },
  },
})
