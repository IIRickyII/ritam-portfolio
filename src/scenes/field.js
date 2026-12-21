import * as THREE from 'three'
import { data } from './data.js'
import { Line2 } from 'three/examples/jsm/lines/Line2.js'
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'

const SPAN = 8 // scene units for the longer side of the slice
const TALL = 2.3 // height of 265 kV/cm, just above the critical field

const RAMP = [['#0a2138', 0], ['#0b4a78', 0.28], ['#0a7fa8', 0.48], ['#3cc0ad', 0.64], ['#ffb02e', 0.8], ['#fff1c9', 1]].map(([hex, at]) => [new THREE.Color(hex), at])
const shade = (v, out) => {
  let i = 1
  while (i < RAMP.length - 1 && v > RAMP[i][1]) i++
  const [a, from] = RAMP[i - 1], [b, to] = RAMP[i]
  return out.lerpColors(a, b, Math.min(Math.max((v - from) / (to - from), 0), 1))
}

// The junctions, in micrometres: [x, depth] points, 3 µm deep with round edges of the same radius.
const arc = (x, from, to) => Array.from({ length: 25 }, (_, i) => {
  const t = from + (to - from) * (i / 24)
  return [x + 3 * Math.sin(t), 3 * Math.cos(t)]
})
const main = [[0, 3], [20, 3], [35, 3], ...arc(40, 0, Math.PI / 2)]
const JUNCTIONS = {
  flat: [[[0, 3], [10, 3]]],
  curved: [main],
  ring: [main, [...arc(49, -Math.PI / 2, 0), ...arc(51, 0, Math.PI / 2)]],
  plate: [main],
}
const RANGE = { plate: [121.7, 189.7], ring: [121.7, 172.5] }

export default async function field(base, design) {
  const { w, h, x: left, wide, deep, maps } = await data(base, `field-${design}`)
  const fields = maps.map((text) => new Uint16Array(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer))
  const unit = SPAN / Math.max(wide, deep)
  const toX = (um) => (um - left - wide / 2) * unit
  const toZ = (um) => (um - deep / 2) * unit

  const surface = new THREE.PlaneGeometry(wide * unit, deep * unit, w - 1, h - 1).rotateX(-Math.PI / 2)
  const color = new THREE.BufferAttribute(new Float32Array(w * h * 3), 3)
  surface.setAttribute('color', color)
  const group = new THREE.Group()
  const skin = new THREE.Mesh(surface, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, envMapIntensity: 0.12, side: THREE.DoubleSide }))
  skin.castShadow = skin.receiveShadow = true
  group.add(skin)

  // Cut faces around the sides, so the map reads as a block of silicon and not as a sheet.
  const row = (y) => Array.from({ length: w }, (_, i) => y * w + i)
  const column = (i) => Array.from({ length: h }, (_, y) => y * w + i)
  const faces = [row(0), row(h - 1), column(0), column(w - 1)].map((edge) => {
    const face = new THREE.PlaneGeometry(1, 1, edge.length - 1, 1)
    face.setAttribute('color', new THREE.BufferAttribute(new Float32Array(edge.length * 6), 3))
    const mesh = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))
    mesh.frustumCulled = false
    group.add(mesh)
    return [edge, face]
  })

  // The junction, draped over the surface as a white line.
  const lines = JUNCTIONS[design].map((points) => {
    const inside = points.filter(([x]) => x >= left && x <= left + wide)
    const path = []
    inside.forEach(([x, z], i) => {
      const [X, Z] = inside[i + 1] ?? [x, z]
      for (let k = 0; k < 8; k++) path.push([x + (X - x) * k / 8, z + (Z - z) * k / 8])
    })
    const line = new Line2(new LineGeometry().setPositions(new Float32Array(path.length * 3)), new LineMaterial({ color: '#ffffff', linewidth: 3 }))
    line.frustumCulled = false
    group.add(line)
    return [path, line.geometry]
  })

  if (design === 'plate') {
    // Metal over the oxide, from the contact to 48 µm, lifted clear of the peaks.
    const plate = new THREE.Mesh(new THREE.BoxGeometry(13 * unit, 0.1, 0.9), new THREE.MeshStandardMaterial({ color: '#ffc45a', roughness: 0.22, metalness: 1 }))
    plate.position.set(toX(41.5), 2.5, toZ(0) - 0.5)
    plate.castShadow = true
    group.add(plate)
  }

  const [low, high] = RANGE[design] ?? [0, 1]
  const tint = new THREE.Color()
  let drawn
  return {
    object: group,
    light: { at: [-5, 7, 4], power: 2.4, reach: 6, normalBias: 0.03 },
    poses: [
      { yaw: 0.5, pitch: 0.78, far: 16, look: [0.1, 1.15, -0.3] },
      { yaw: -0.3, pitch: 0.5, far: 11, look: [-0.5, 1.1, -0.6] },
      { yaw: -0.5, pitch: 0.42, far: 9.5, look: [0.9, 1.1, -0.8] },
    ],
    views: [
      ['Whole slice', { yaw: -0.5, pitch: 0.6, far: 18.5, look: [0, 0.6, 0] }],
      ['Along the surface', { yaw: 0, pitch: 0.16, far: 14, look: [0, 1, 0] }],
      ['From behind', { yaw: Math.PI - 0.5, pitch: 0.62, far: 16, look: [0, 0.6, 0] }],
      ['From above', { yaw: 0, pitch: 1.52, far: 17, look: [0, 0, 0] }],
    ],
    closest: 1.5,
    farthest: 30,
    update({ value }) {
      const t = fields.length > 1 ? Math.min(Math.max((value - low) / (high - low), 0), 1) : 0
      if (t === drawn) return
      drawn = t
      const last = fields[fields.length - 1]
      const at = surface.attributes.position
      for (let i = 0; i < w * h; i++) {
        const v = (fields[0][i] + (last[i] - fields[0][i]) * t) / 65535
        at.setY(i, v * TALL)
        shade(v, tint).toArray(color.array, i * 3)
      }
      at.needsUpdate = color.needsUpdate = true
      surface.computeVertexNormals()
      for (const [edge, face] of faces) {
        const p = face.attributes.position, c = face.attributes.color, n = edge.length
        edge.forEach((from, i) => {
          p.setXYZ(i, at.getX(from), at.getY(from), at.getZ(from))
          p.setXYZ(n + i, at.getX(from), -0.5, at.getZ(from))
          tint.fromArray(color.array, from * 3).multiplyScalar(0.55).toArray(c.array, i * 3)
          tint.multiplyScalar(0.12).toArray(c.array, (n + i) * 3)
        })
        p.needsUpdate = c.needsUpdate = true
      }
      for (const [path, shape] of lines) {
        shape.setPositions(path.flatMap(([x, z]) => {
          const a = Math.min(Math.max((x - left) / wide * (w - 1), 0), w - 1), b = Math.min(Math.max(z / deep * (h - 1), 0), h - 1)
          const i0 = Math.floor(a), j0 = Math.floor(b), i1 = Math.min(i0 + 1, w - 1), j1 = Math.min(j0 + 1, h - 1)
          const y = (at.getY(j0 * w + i0) * (1 - a + i0) + at.getY(j0 * w + i1) * (a - i0)) * (1 - b + j0) + (at.getY(j1 * w + i0) * (1 - a + i0) + at.getY(j1 * w + i1) * (a - i0)) * (b - j0)
          return [toX(x), y + 0.03, toZ(z)]
        }))
      }
    },
  }
}
