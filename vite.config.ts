import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Inline the vector artwork in the initial HTML so CSS and the scene can animate it.
export default defineConfig({
  publicDir: 'waterfront/static',
  plugins: [{
    name: 'waterfront-artwork',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const icons = JSON.parse(readFileSync('waterfront/icons.json', 'utf8'))
        return html.replace('<!--BRIDGE-->', readFileSync('waterfront/bridge.svg', 'utf8'))
          .replace(/\{\{(\w+)\}\}/g, (_, name) => {
            if (!icons[name]) throw new Error('Missing icon ' + name)
            return icons[name]
          })
      }
    }
  }]
})
