import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { PROJECTS } from '../src/content.js'
import Rich from '../src/Rich.jsx'

// The app reads the address and makes a canvas when it loads, so it gets the same stand-ins as the build.
let App
beforeAll(async () => {
  globalThis.location = { pathname: '/ritam-portfolio/', hash: '' }
  globalThis.document = { addEventListener() {}, createElement: () => ({ getContext() {} }) }
  App = (await import('../src/App.jsx')).default
})
const at = (path) => { location.pathname = `/ritam-portfolio/${path}`; return renderToStaticMarkup(<App />) }

describe('Rich', () => {
  it('sets the words between double asterisks in bold, and nothing else', () => {
    expect(renderToStaticMarkup(<p><Rich text="A **chip** with **seven** devices." /></p>)).toBe('<p>A <strong>chip</strong> with <strong>seven</strong> devices.</p>')
    expect(renderToStaticMarkup(<p><Rich text="R&D" /></p>)).toBe('<p>R&amp;D</p>')
  })
})

describe('pages', () => {
  it('draws the home page with every section and no stray markers', () => {
    const html = at('')
    for (const id of ['about', 'experience', 'work', 'software', 'skills', 'education', 'contact']) expect(html).toContain(`id="${id}"`)
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).not.toMatch(/\*\*|undefined|NaN|\[object/)
    for (const p of PROJECTS) expect(html).toContain(`href="/ritam-portfolio/work/${p.id}/"`)
  })

  it.each(PROJECTS.map((p) => [p.id, p]))('draws the %s page with its title, designs, detail and next project', (id, p) => {
    const html = at(`work/${id}/`)
    const page = html.replace(/<main[^>]* hidden="">.*?<\/main>/s, '')
    expect(page.match(/<h1/g)).toHaveLength(1)
    expect(page).toContain(`>${p.title}</h1>`)
    for (const d of p.designs) expect(page).toContain(`href="/ritam-portfolio/work/${id}/3d/${d.id}/"`)
    for (const d of p.detail) expect(page).toContain(d.title)
    expect(page).not.toMatch(/\*\*|undefined|NaN|\[object/)
    const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length]
    expect(page).toMatch(new RegExp(`aria-label="Next project".*${next.title}`, 's'))
  })

  it('isolates every link that opens a new tab', () => {
    for (const path of ['', ...PROJECTS.map((p) => `work/${p.id}/`)]) {
      for (const [tag] of at(path).matchAll(/<a [^>]*target="_blank"[^>]*>/g)) expect(tag).toMatch(/rel="[^"]*noreferrer/)
    }
  })

  it('links the phones and the email correctly', () => {
    const html = at('')
    expect(html).toContain('href="mailto:ritam.biswas.10@gmail.com"')
    expect(html).toContain('href="tel:+46764443846"')
    expect(html).toContain('href="tel:+917278024495"')
  })
})
