import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages serves this project at /referx-site/
  base: '/referx-site/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  build: {
    rollupOptions: {
      // two pages: the original hero (index) and the Shopify-structured v2
      input: {
        main: path.resolve(import.meta.dirname, 'index.html'),
        v2: path.resolve(import.meta.dirname, 'v2.html'),
      },
    },
  },
})
