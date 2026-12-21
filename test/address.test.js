import { describe, expect, it } from 'vitest'
import { HOME, address, read, titleOf } from '../src/address.js'
import { PROJECTS } from '../src/content.js'

describe('addresses', () => {
  it('starts at the site root', () => {
    expect(HOME).toBe('/ritam-portfolio/')
  })

  it('gives every project and model an address that reads back to it', () => {
    for (const project of PROJECTS) {
      expect(read(address(project.id))).toEqual({ project, design: undefined })
      for (const design of project.designs) {
        expect(address(project.id, design.id)).toBe(`/ritam-portfolio/work/${project.id}/3d/${design.id}/`)
        expect(read(address(project.id, design.id))).toEqual({ project, design })
      }
    }
  })

  it('reads an address without its last slash', () => {
    expect(read('/ritam-portfolio/work/field').project?.id).toBe('field')
    expect(read('/ritam-portfolio/work/field/3d/ring').design?.id).toBe('ring')
  })

  it('treats the home page and unknown places as no project', () => {
    for (const path of ['/ritam-portfolio/', '/ritam-portfolio/work/', '/ritam-portfolio/work/nothing/', '/ritam-portfolio/about/', '/elsewhere/work/field/']) {
      expect(read(path)).toEqual({ project: undefined, design: undefined })
    }
  })

  it('opens the project page, without a model, for a model it does not know', () => {
    const { project, design } = read('/ritam-portfolio/work/field/3d/nothing/')
    expect(project?.id).toBe('field')
    expect(design).toBeUndefined()
  })

  it('titles each page', () => {
    expect(titleOf()).toBe('Ritam Biswas: nanotechnology engineer in Stockholm')
    for (const project of PROJECTS) {
      expect(titleOf(project)).toBe(`${project.title} | Ritam Biswas`)
      expect(titleOf(project)).not.toMatch(/\u2060/)
    }
  })
})
