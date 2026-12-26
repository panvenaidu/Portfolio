import { defineConfig } from 'vite'
import { readFileSync, readdirSync } from 'node:fs'

// <!-- @name --> in any page is replaced with partials/name.html.
const partials = {
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: html =>
      html.replace(/<!-- @([\w-]+) -->/g, (_, name) => readFileSync(`partials/${name}.html`, 'utf8')),
  },
  handleHotUpdate({ file, server }) {
    if (file.includes('/partials/')) server.ws.send({ type: 'full-reload' })
  },
}

export default defineConfig({
  plugins: [partials],
  server: { host: 'localhost', port: 5173 },
  preview: { host: 'localhost', port: 4173 },
  build: {
    rollupOptions: {
      input: ['index.html', ...readdirSync('projects').map(name => `projects/${name}`)],
    },
  },
})
