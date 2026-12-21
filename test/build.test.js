import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { PROJECTS } from '../src/content.js'

const site = 'https://iirickyii.github.io/ritam-portfolio/'
const pages = ['', ...PROJECTS.flatMap((p) => [`work/${p.id}/`, ...p.designs.map((d) => `work/${p.id}/3d/${d.id}/`)])]
const read = (path) => readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8')

// A fresh production build, so the checks never look at an old one.
beforeAll(() => { execSync('npx vite build --logLevel error', { cwd: new URL('..', import.meta.url), stdio: 'pipe' }) }, 60000)

describe('the production build', () => {
  it('writes a page for every address, and the 404 page', () => {
    expect(pages).toHaveLength(19)
    for (const path of [...pages.map((p) => `${p}index.html`), '404.html', 'sitemap.xml', 'icon-rb.svg', 'icon-rb-96.png', 'icon-rb-180.png', 'share.jpg']) expect(existsSync(new URL(`../dist/${path}`, import.meta.url)), path).toBe(true)
  })

  it.each(pages)('/%s carries a policy that allows exactly its own inline script', (path) => {
    const html = read(`${path}index.html`)
    const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1]
    expect(policy).toMatch(/default-src 'self'/)
    expect(policy).toMatch(/object-src 'none'/)
    const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    expect(inline).toHaveLength(1)
    expect(policy).toContain(`'sha256-${createHash('sha256').update(inline[0][1]).digest('base64')}'`)
    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('<script'))
  })

  it.each(pages)('/%s names itself for search engines and sharing', (path) => {
    const html = read(`${path}index.html`)
    const project = PROJECTS.find((p) => path.startsWith(`work/${p.id}/`))
    const url = project ? `${site}work/${project.id}/` : site
    expect(html).toContain(`<link rel="canonical" href="${url}" />`)
    expect(html).toContain(`<meta property="og:url" content="${url}" />`)
    expect(html).toContain(project ? `<title>${project.title} | Ritam Biswas</title>` : '<title>Ritam Biswas: nanotechnology engineer in Stockholm</title>')
    expect(html.match(/<meta name="description" content="([^"]{60,})"/)).toBeTruthy()
    expect(html).not.toMatch(/\*\*/)
  })

  it.each(pages)('/%s carries its text for readers without script, hidden when script runs', (path) => {
    const html = read(`${path}index.html`)
    expect(html).toContain('<style>.mo-js .text { display: none }</style>')
    expect(html).toMatch(/<div id="root"><div class="text">.{2000,}<\/div><\/div>/s)
    expect(html.match(/<h1/g)).toHaveLength(1)
  })

  it('tells search engines who the site is about, on the home page only', () => {
    const data = JSON.parse(read('index.html').match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
    expect(data.mainEntity.name).toBe('Ritam Biswas')
    expect(data.mainEntity).not.toHaveProperty('email')
    expect(data.mainEntity).not.toHaveProperty('telephone')
    expect(read('work/field/index.html')).not.toContain('application/ld+json')
  })

  it('lists the home page and the three projects in the sitemap', () => {
    const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, u]) => u)
    expect(urls).toEqual([site, ...PROJECTS.map((p) => `${site}work/${p.id}/`)])
  })

  it('loads nothing from other sites', () => {
    for (const path of [...pages.map((p) => `${p}index.html`), '404.html']) {
      for (const [, url] of read(path).matchAll(/<(?:script|link|img)[^>]*(?:src|href)="(https?:[^"]+)"/g)) expect(url, path).toMatch(/^https:\/\/iirickyii\.github\.io\//)
    }
  })
})
