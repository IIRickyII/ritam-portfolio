import { reading } from './simulated.js'

export const SCENES = {
  actuator: () => import('./scenes/device.js'),
  field: () => import('./scenes/field.js'),
  composite: () => import('./scenes/composite.js'),
}

/** [value, what it does] for a slider. On the whole chip two kinds of actuator move at once. */
export const readout = ({ kind }, design, value) => {
  if (design === 'chip') return [`${Math.abs(value)} V`, value ? `All seven devices move ${value > 0 ? 'right' : 'left'}` : 'At rest']
  return reading[kind](design, value)
}
