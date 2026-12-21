import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { defineConfig, runnerImport } from 'vite'
import react from '@vitejs/plugin-react'
import { CONTACT, EDUCATION, PROJECTS } from './src/content.js'

const base = '/ritam-portfolio/'
const site = `https://iirickyii.github.io${base}`
const plain = (text) => text.replace('\u2060', '').replaceAll('**', '').replaceAll('&', '&amp;').replaceAll('"', '&quot;')

/** Tells search engines who the site is about, and which other profiles are the same person. */
const person = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: {
    '@type': 'Person',
    '@id': `${site}#person`,
    name: 'Ritam Biswas',
    description: 'Nanotechnology engineer in Stockholm',
    url: site,
    image: `${site}images/me-1280.webp`,
    homeLocation: { '@type': 'City', name: 'Stockholm' },
    affiliation: { '@type': 'CollegeOrUniversity', name: 'KTH Royal Institute of Technology', url: 'https://www.kth.se/' },
    alumniOf: EDUCATION.slice(1).map(({ school }) => ({ '@type': 'CollegeOrUniversity', name: school })),
    sameAs: [CONTACT.linkedin, CONTACT.github, CONTACT.instagram],
  },
}

/**
 * What the pages may load and run: only the site's own files, and of the scripts written into the page only
 * the one whose fingerprint is here. GitHub Pages sends no such header, so the pages carry it themselves.
 * Styles stay open to inline rules, which the app sets on its elements.
 */
const policy = (page) => {
  const inline = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`)
  if (inline.length !== 1) throw new Error(`Expected one inline script in index.html, found ${inline.length}`)
  return [
    "default-src 'self'", `script-src 'self' ${inline.join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
    "font-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'none'",
  ].join('; ')
}

/** The text of a page as HTML. The app is drawn once in Node, with stand-ins for the parts of a browser it reads on loading. */
const drawer = async () => {
  globalThis.location = { pathname: base, hash: '' }
  globalThis.document = { addEventListener() {}, createElement: () => ({ getContext() {} }) }
  const load = async (id) => (await runnerImport(id, { configFile: false, logLevel: 'error', base, plugins: [react()] })).module
  const { default: text } = await load('./src/text.jsx')
  return (path) => {
    location.pathname = `${base}${path}`
    return text()
      .replace(/<link rel="preload"[^>]*>/g, '') // the head has the ones that matter
      .replace(/<main[^>]* hidden="">.*?<\/main>/s, '') // the home page, which the app keeps under a project page
      .replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" ') // so no picture is fetched ahead of the app
  }
}

/**
 * Writes a page for every project and every model, so each has an address that can be opened and shared
 * with its own title and description. They all load the same app, which reads the address.
 * Each also carries its own text for readers that run no script. With script it is never drawn: the app
 * takes its place before the first paint, so the page arrives and moves as if the text were not there.
 */
const pages = () => ({
  name: 'pages',
  apply: 'build',
  async closeBundle() {
    const font = readdirSync('dist/assets').find((file) => /^archivo-latin-wdth-normal.*woff2$/.test(file))
    const built = readFileSync('dist/index.html', 'utf8')
    if (!built.includes('<meta charset="UTF-8" />')) throw new Error('index.html has no <meta charset="UTF-8" /> to put the policy after')
    const html = built
      .replace('<meta charset="UTF-8" />', () => `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy(built)}" />`)
      .replace('</title>', `</title>\n    <link rel="preload" as="font" type="font/woff2" href="${base}assets/${font}" crossorigin />`)
    const widths = [1280, 1920, 2560].map((width) => `${base}images/me-${width}.webp ${width}w`).join(', ')
    const portrait = `<link rel="preload" as="image" imagesrcset="${widths}" imagesizes="(max-width: 639px) and (min-resolution: 2.5dppx) 640px, (max-width: 639px) 960px, max(100vw, 131svh)" fetchpriority="high" />`
    const home = html.replace('</title>', `</title>\n    ${portrait}`)
    const draw = await drawer()
    const withText = (page, path) => page
      .replace('</title>', '</title>\n    <style>.mo-js .text { display: none }</style>') // first, so it never waits for a style sheet
      .replace('<div id="root"></div>', () => `<div id="root"><div class="text">${draw(path)}</div></div>`)
    writeFileSync('dist/404.html', home)
    writeFileSync('dist/index.html', withText(home, '').replace('</head>', () => `  <script type="application/ld+json">${JSON.stringify(person)}</script>\n  </head>`))
    const places = ['', ...PROJECTS.map(({ id }) => `work/${id}/`)]
    writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${places.map((place) => `  <url><loc>${site}${place}</loc></url>\n`).join('')}</urlset>\n`)
    for (const { id, title, short, designs } of PROJECTS) {
      const name = `${plain(title)} | Ritam Biswas`
      const page = html
        .replace(/<title>.*?<\/title>/, `<title>${name}</title>`)
        .replace(/(property="og:title" content=")[^"]*/, `$1${name}`)
        .replace(/((?:name="description"|property="og:description") content=")[^"]*/g, `$1${plain(short)}`)
        .replace(/(property="og:url" content="|rel="canonical" href=")[^"]*/g, `$1${site}work/${id}/`)
      const full = withText(page, `work/${id}/`)
      for (const path of [`work/${id}`, ...designs.map((design) => `work/${id}/3d/${design.id}`)]) {
        mkdirSync(`dist/${path}`, { recursive: true })
        writeFileSync(`dist/${path}/index.html`, full)
      }
    }
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), pages()],
  base,
  test: { setupFiles: ['test/setup.js'] },
})
