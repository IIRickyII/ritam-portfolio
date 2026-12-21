import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BUILDS, CONTACT, EDUCATION, EXPERIENCE, NOW, PROJECTS, SKILLS } from '../src/content.js'

const file = (path) => new URL(`../public/${path}`, import.meta.url)

/** Every piece of text a visitor can read, with where it comes from. */
const texts = () => {
  const out = []
  const walk = (value, where) => {
    if (typeof value === 'string') out.push([where, value])
    else if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${where}[${i}]`))
    else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => walk(v, `${where}.${k}`))
  }
  walk({ NOW, PROJECTS, BUILDS, EXPERIENCE, SKILLS, EDUCATION }, 'content')
  return out.filter(([where]) => !/\.(id|tour|name|kind|href|at)$/.test(where))
}

describe('projects', () => {
  it('have unique ids, and unique design ids within each', () => {
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(PROJECTS.length)
    for (const p of PROJECTS) expect(new Set(p.designs.map((d) => d.id)).size).toBe(p.designs.length)
  })

  it.each(PROJECTS.map((p) => [p.id, p]))('%s has every picture it shows', (id, p) => {
    for (const size of ['', '-640', '-1080']) expect(existsSync(file(`images/${p.image.name}${size}.webp`)), `${p.image.name}${size}`).toBe(true)
    for (const d of p.designs) expect(existsSync(file(`images/3d/${id}-${d.id}.webp`)), `3d/${id}-${d.id}`).toBe(true)
    expect(p.image.alt.length).toBeGreaterThan(20)
  })

  it.each(PROJECTS.map((p) => [p.id, p]))('%s has the data for every model', (id, p) => {
    if (id === 'actuator') for (const d of p.designs) expect(existsSync(file(`data/${d.id === 'chip' ? 'chip' : `device-${d.id}`}.json`))).toBe(true)
    if (id === 'field') for (const d of p.designs) expect(existsSync(file(`data/field-${d.id}.json`))).toBe(true)
    if (id === 'composite') {
      const beds = JSON.parse(readFileSync(file('data/particles.json'), 'utf8'))
      for (const d of p.designs) expect(beds[d.id], d.id).toBeTruthy()
    }
  })

  it.each(PROJECTS.map((p) => [p.id, p]))('%s keeps its tour and sliders in range', (id, p) => {
    if (p.tour !== undefined) expect(p.designs.map((d) => d.id)).toContain(p.tour)
    for (const { value } of p.chapters) {
      if (p.control.options) expect(p.control.options[value], `chapter value ${value}`).toBeTruthy()
      else expect(value >= p.control.min && value <= p.control.max, `chapter value ${value}`).toBe(true)
    }
    for (const c of [p.control, ...p.designs.map((d) => d.control)].filter((c) => c && !c.options)) {
      expect(c.max).toBeGreaterThan(c.min)
      if (c.start !== undefined) expect(c.start >= c.min && c.start <= c.max).toBe(true)
      expect(Number.isInteger(Math.round((c.max - c.min) / c.step * 1e6) / 1e6), 'the maximum lies on a step').toBe(true)
    }
  })

  it('link out only over https', () => {
    for (const p of PROJECTS.filter((one) => one.link)) expect(p.link.href).toMatch(/^https:\/\/github\.com\//)
  })
})

describe('text', () => {
  it('opens and closes every bold keyword', () => {
    for (const [where, text] of texts()) expect(text.split('**').length % 2, where).toBe(1)
  })

  it('has no doubled or stray spaces', () => {
    for (const [where, text] of texts()) expect(text, where).not.toMatch(/ {2}|^\s|\s$| [,.;:]/)
  })

  it('ends every sentence-length text with a full stop', () => {
    const sentences = texts().filter(([where, text]) => /\.(text|short|lead|more|note)$|\.points\[\d+\]$/.test(where) && text.split(' ').length > 6)
    expect(sentences.length).toBeGreaterThan(40)
    for (const [where, text] of sentences) expect(text, where).toMatch(/[.!?]$/)
  })

  it('keeps to British spelling', () => {
    const american = /\b(analyz\w*|optimiz\w*|recogniz\w*|organiz\w*|modeled|modeling|color\w*|behavior\w*|center\w*|vapor|aluminum|program me)\b/i
    for (const [where, text] of texts()) expect(text, where).not.toMatch(american)
  })

  it('always says micro and nano devices, never microdevices', () => {
    for (const [where, text] of texts()) expect(text, where).not.toMatch(/microdevice/i)
  })

  it('uses typographic apostrophes', () => {
    for (const [where, text] of texts()) expect(text, where).not.toMatch(/\w'\w/)
  })

  it('writes periods the same way', () => {
    for (const { period } of [...EXPERIENCE, ...EDUCATION]) expect(period).toMatch(/^[A-Z][a-z]{2} \d{4} to ([A-Z][a-z]{2} \d{4}|present)$/)
  })
})

describe('contact', () => {
  it('has well-formed details', () => {
    expect(CONTACT.email).toMatch(/^[\w.+-]+@[\w-]+\.[\w.]+$/)
    for (const phone of CONTACT.phones) expect(phone).toMatch(/^\+(46|91) [\d-]+$/)
    for (const url of [CONTACT.linkedin, CONTACT.github, CONTACT.instagram]) expect(url).toMatch(/^https:\/\//)
  })
})
