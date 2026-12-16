import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { PROJECTS } from './src/content.js'

const base = '/ritam-portfolio/'
const site = `https://iirickyii.github.io${base}`
const plain = (text) => text.replace('\u2060', '').replaceAll('**', '').replaceAll('&', '&amp;').replaceAll('"', '&quot;')

/**
 * Writes a page for every project and every model, so each has an address that can be opened and shared
 * with its own title and description. They all load the same app, which reads the address.
 */
const pages = () => ({
  name: 'pages',
  apply: 'build',
  closeBundle() {
    const font = readdirSync('dist/assets').find((file) => /^archivo-latin-wdth-normal.*woff2$/.test(file))
    const html = readFileSync('dist/index.html', 'utf8').replace('</title>', `</title>\n    <link rel="preload" as="font" type="font/woff2" href="${base}assets/${font}" crossorigin />`)
    const widths = [1280, 1920, 2560].map((width) => `${base}images/me-${width}.webp ${width}w`).join(', ')
    const portrait = `<link rel="preload" as="image" imagesrcset="${widths}" imagesizes="(max-width: 639px) and (min-resolution: 2.5dppx) 640px, (max-width: 639px) 960px, max(100vw, 131svh)" fetchpriority="high" />`
    const home = html.replace('</title>', `</title>\n    ${portrait}`)
    writeFileSync('dist/index.html', home)
    writeFileSync('dist/404.html', home)
    for (const { id, title, short, designs } of PROJECTS) {
      const name = `${plain(title)} | Ritam Biswas`
      const page = html
        .replace(/<title>.*?<\/title>/, `<title>${name}</title>`)
        .replace(/(property="og:title" content=")[^"]*/, `$1${name}`)
        .replace(/((?:name="description"|property="og:description") content=")[^"]*/g, `$1${plain(short)}`)
        .replace(/(property="og:url" content="|rel="canonical" href=")[^"]*/g, `$1${site}work/${id}/`)
      for (const path of [`work/${id}`, ...designs.map((design) => `work/${id}/3d/${design.id}`)]) {
        mkdirSync(`dist/${path}`, { recursive: true })
        writeFileSync(`dist/${path}/index.html`, page)
      }
    }
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), pages()],
  base,
})
