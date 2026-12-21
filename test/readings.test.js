import { describe, expect, it } from 'vitest'
import { PROJECTS } from '../src/content.js'
import { readout } from '../src/models.js'
import { PEAK, TRAVEL, reading } from '../src/simulated.js'

/** Every position a range slider can take, as the browser snaps it to its step. */
const positions = ({ min, max, step }) => {
  const out = []
  for (let i = 0; min + i * step <= max + 1e-9; i++) out.push(Number((min + i * step).toFixed(6)))
  return out
}

const sliders = PROJECTS.flatMap((project) => [
  ...(project.control.options ? [] : [[project.id, project.tour, project.control]]),
  ...project.designs.filter((design) => design.control).map((design) => [project.id, design.id, design.control]),
])

describe('slider readings', () => {
  it('covers the sliders of the site', () => {
    expect(sliders.length).toBe(9)
  })

  it.each(sliders)('%s %s reads sensibly at every position', (project, design, control) => {
    for (const value of positions(control)) {
      const [amount, result] = readout(control, design, value)
      expect(amount, `${design} at ${value}`).toMatch(/^\d+(\.\d)? V$/)
      expect(result, `${design} at ${value}`).not.toMatch(/NaN|undefined|Infinity/)
    }
  })

  it('reads travel to either side, and at rest in the middle', () => {
    expect(reading.travel('b', 0)).toEqual(['0 V', 'At rest'])
    expect(reading.travel('b', 65)).toEqual(['65 V', '0.049 mm to the right'])
    expect(reading.travel('b', -65)).toEqual(['65 V', '0.049 mm to the left'])
    expect(reading.travel('a', 65)[1]).toBe('0.045 mm to the right')
    expect(reading.travel('a', 1)[1]).toBe('Under 0.001 mm to the right')
  })

  it('keeps travel growing with voltage', () => {
    for (const list of Object.values(TRAVEL)) {
      expect(list).toHaveLength(66)
      list.slice(1).forEach((v, i) => expect(v).toBeGreaterThan(list[i]))
    }
  })

  it('reads the field limits the text states', () => {
    expect(reading.peak('plate', 121.7)[1]).toBe('73% of its limit, highest at the curved edge')
    expect(reading.peak('plate', 189.7)[1]).toBe('At its limit, highest at the edge of the plate')
    expect(reading.peak('ring', 172.5)[1]).toBe('At its limit, highest at the edge of the ring')
    expect(reading.peak('ring', 121.7)[1]).toMatch(/^77% of its limit/)
  })

  it('interpolates between saved voltages', () => {
    const [amount, result] = reading.peak('plate', 126.2)
    expect(amount).toBe('126.2 V')
    const share = Number(result.match(/^(\d+)%/)[1])
    expect(share).toBeGreaterThan(73)
    expect(share).toBeLessThan(80)
  })

  it('keeps the saved field points in voltage order', () => {
    for (const list of Object.values(PEAK)) list.slice(1).forEach(([v], i) => expect(v).toBeGreaterThan(list[i][0]))
  })

  it('reads the whole chip in both directions', () => {
    expect(readout({ kind: 'travel' }, 'chip', 0)).toEqual(['0 V', 'At rest'])
    expect(readout({ kind: 'travel' }, 'chip', -20)).toEqual(['20 V', 'All seven devices move left'])
    expect(readout({ kind: 'travel' }, 'chip', 20)).toEqual(['20 V', 'All seven devices move right'])
  })
})
