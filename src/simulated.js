// Modelled shuttle travel in micrometres at 0, 1, 2 ... 65 V, from x_vs_V_model.csv of the group report.
// The original actuator (layouts 5A6 and 5C6) and the alternative one (5B6 and 5D6).
const ORIGINAL = [0, 0.01, 0.04, 0.091, 0.162, 0.253, 0.364, 0.495, 0.647, 0.819, 1.011, 1.224, 1.457, 1.711, 1.985, 2.28, 2.595, 2.931, 3.287, 3.664, 4.062, 4.481, 4.921, 5.382, 5.863, 6.366, 6.891, 7.436, 8.003, 8.592, 9.202, 9.833, 10.487, 11.162, 11.86, 12.579, 13.321, 14.086, 14.873, 15.682, 16.514, 17.369, 18.248, 19.149, 20.074, 21.022, 21.995, 22.991, 24.011, 25.055, 26.124, 27.217, 28.335, 29.478, 30.646, 31.84, 33.059, 34.304, 35.576, 36.873, 38.197, 39.548, 40.926, 42.331, 43.764, 45]
const ALTERNATIVE = [0, 0.011, 0.044, 0.098, 0.174, 0.272, 0.392, 0.534, 0.697, 0.883, 1.09, 1.319, 1.57, 1.844, 2.139, 2.457, 2.796, 3.158, 3.542, 3.949, 4.378, 4.83, 5.304, 5.801, 6.321, 6.863, 7.429, 8.017, 8.629, 9.264, 9.923, 10.605, 11.31, 12.039, 12.793, 13.57, 14.371, 15.197, 16.047, 16.922, 17.822, 18.746, 19.696, 20.671, 21.671, 22.697, 23.749, 24.827, 25.931, 27.062, 28.219, 29.404, 30.615, 31.854, 33.12, 34.414, 35.737, 37.087, 38.467, 39.875, 41.312, 42.779, 44.276, 45.803, 47.36, 48.948]
export const TRAVEL = { a: ORIGINAL, b: ALTERNATIVE, c: ORIGINAL, d: ALTERNATIVE }

// Simulated peak field in silicon: [reverse volts, kV/cm, position in µm], from each run's peak_field.csv.
export const PEAK = {
  plate: [[121.7, 191.6, 40.9], [130.7, 200.3, 40.9], [140.7, 209.8, 40.9], [150.7, 219.1, 47.9], [160.7, 230.5, 47.9], [170.7, 241.7, 47.9], [171.7, 242.8, 47.9], [172.7, 243.9, 47.9], [173.7, 245.1, 47.9], [174.7, 246.2, 47.9], [175.7, 247.3, 47.9], [176.7, 248.4, 47.9], [177.7, 249.5, 47.9], [178.7, 250.6, 47.9], [179.7, 251.7, 47.9], [180.7, 252.8, 47.9], [181.7, 253.9, 47.9], [182.7, 255.0, 47.9], [183.7, 256.1, 47.9], [184.7, 257.2, 47.9], [185.7, 258.3, 47.9], [186.7, 259.4, 47.9], [187.7, 260.5, 47.9], [188.7, 261.6, 47.9], [189.7, 262.7, 47.9]],
  ring: [[121.7, 202.3, 53.2], [124.2, 205.4, 53.2], [127.8, 210.0, 53.2], [133.3, 216.8, 53.2], [141.5, 226.8, 53.2], [151.5, 238.7, 53.2], [161.5, 250.3, 53.2], [171.5, 261.5, 53.2], [172.5, 262.7, 53.2]],
}

const LIMIT = 262 // kV/cm, the critical field of the study (parameters.json)

const between = (list, at) => {
  const i = Math.max(list.findIndex(([v]) => v >= at), 1)
  const [from, low] = list[i - 1], [to, high, place] = list[i]
  return [low + (high - low) * (at - from) / (to - from), place]
}

/** What the slider's value means, in words: [value, result]. */
export const reading = {
  travel: (layout, volts) => {
    const v = Math.abs(Math.round(volts))
    const mm = TRAVEL[layout][v] / 1000
    return [`${v} V`, v ? `${mm < 0.001 ? 'Under 0.001' : mm.toFixed(3)} mm to the ${volts > 0 ? 'right' : 'left'}` : 'At rest']
  },
  peak: (design, volts) => {
    const [field, place] = between(PEAK[design], volts)
    const where = design === 'ring' ? 'edge of the ring' : place > 45 ? 'edge of the plate' : 'curved edge'
    const stress = field >= LIMIT ? 'At its limit' : `${Math.floor((100 * field) / LIMIT)}% of its limit`
    return [`${volts.toFixed(1)} V`, `${stress}, highest at the ${where}`]
  },
}
