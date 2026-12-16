import * as THREE from 'three'
import { TRAVEL } from '../simulated.js'

const MM = 1e-3 // layout data is in micrometres, the scene in millimetres
const THICK = 0.1

const metal = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 1 })

/** The travel of one actuator: a uniform that shifts every vertex by its own share of the stroke. */
const sprung = (material, travel) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.travel = travel
    shader.vertexShader = `attribute float follow;\nuniform float travel;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += follow * travel;')
  }
  return material
}

const outline = (flat, Type) => {
  const path = new Type()
  for (let i = 0; i < flat.length; i += 2) path[i ? 'lineTo' : 'moveTo'](flat[i] * MM, flat[i + 1] * MM)
  return path
}

const extrude = (rings, bevel) => {
  const shape = outline(rings[0], THREE.Shape)
  shape.holes = rings.slice(1).map((ring) => outline(ring, THREE.Path))
  const edge = bevel ? 0.0012 : 0
  const solid = new THREE.ExtrudeGeometry(shape, { depth: THICK - 2 * edge, bevelEnabled: bevel, bevelThickness: edge, bevelSize: edge, bevelOffset: -edge, bevelSegments: 1, curveSegments: 1 })
  solid.translate(0, 0, edge)
  return solid.rotateX(-Math.PI / 2)
}

/** Gives each vertex the weight of the nearest layout point; bevels move points by about a micrometre. */
const weigh = (solid, rings, follow) => {
  const cell = (x, y) => `${Math.round(x / 4)},${Math.round(y / 4)}`
  const near = new Map()
  rings.forEach((ring, r) => follow[r].forEach((weight, i) => {
    const key = cell(ring[i * 2], ring[i * 2 + 1])
    if (!near.has(key)) near.set(key, [])
    near.get(key).push([ring[i * 2], ring[i * 2 + 1], weight])
  }))
  const at = solid.attributes.position
  const weights = new Float32Array(at.count)
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i) / MM, y = -at.getZ(i) / MM
    let best = Infinity
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      for (const [px, py, weight] of near.get(cell(x + a * 4, y + b * 4)) ?? []) {
        const far = (px - x) ** 2 + (py - y) ** 2
        if (far < best) { best = far; weights[i] = weight }
      }
    }
  }
  solid.setAttribute('follow', new THREE.BufferAttribute(weights, 1))
  return solid
}

/** Top face and side walls for each role. Gold moves, blue drives, teal locks, grey stays. */
const COLORS = {
  fixed: ['#66758f', '#39465c'],
  drive: ['#9fb9de', '#5d7396'],
  moving: ['#ffc45a', '#c98a2c'],
  lock: ['#5fd0bd', '#2c8a7c'],
  pull: ['#c9d4e6', '#7d8ba4'],
}

const build = (data, travel, bevel) => data.parts.map(({ role, rings, follow }) => {
  const solid = extrude(rings, bevel)
  const faces = COLORS[role].map((color, i) => metal(color, i ? 0.38 : role === 'fixed' ? 0.36 : 0.25))
  const mesh = new THREE.Mesh(follow ? weigh(solid, rings, follow) : solid, follow ? faces.map((face) => sprung(face, travel)) : faces)
  if (follow) mesh.customDepthMaterial = sprung(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), travel)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
})

const read = async (base, name) => (await fetch(`${base}data/${name}.json`)).json()

const stroke = (layout, volts) => {
  const v = Math.min(Math.abs(volts), 65), i = Math.min(Math.floor(v), 64), list = TRAVEL[layout]
  return Math.sign(volts) * (list[i] + (list[i + 1] - list[i]) * (v - i)) * MM
}

/** The oxide and the handle wafer, and the gap that opens when the layers are pulled apart. */
const wafer = (width, length, x, z, device, lift) => {
  const oxide = new THREE.Mesh(new THREE.BoxGeometry(width, 0.002, length), new THREE.MeshPhysicalMaterial({ color: '#4aa3ff', roughness: 0.1, metalness: 0, transparent: true, opacity: 0.5 }))
  const handle = new THREE.Mesh(new THREE.BoxGeometry(width, 0.5, length), metal('#44546f', 0.34))
  handle.receiveShadow = true
  for (const layer of [oxide, handle]) layer.position.set(x, 0, z)
  const body = new THREE.Group().add(device, oxide, handle)
  return [body, (open) => {
    device.position.y = 0.002 + open * 1.5 * lift
    oxide.position.y = 0.001 + open * 0.55 * lift
    handle.position.y = -0.25 - open * 0.4 * lift
  }]
}

const chip = async (base) => {
  const plan = await read(base, 'chip')
  const layouts = {}
  await Promise.all(['a', 'b', 'c', 'd'].map(async (name) => {
    const travel = { value: 0 }
    layouts[name] = { travel, parts: build(await read(base, `device-${name}`), travel, false) }
  }))
  const device = new THREE.Group()
  for (const [name, x, y] of plan.devices) {
    const copy = new THREE.Group()
    for (const part of layouts[name].parts) {
      const mesh = part.clone()
      mesh.customDepthMaterial = part.customDepthMaterial
      copy.add(mesh)
    }
    copy.position.set(x * MM, 0, -y * MM)
    device.add(copy)
  }
  for (const rings of plan.rest) {
    const mesh = new THREE.Mesh(extrude(rings, false), [metal(COLORS.fixed[0], 0.36), metal(COLORS.fixed[1], 0.38)])
    mesh.receiveShadow = true
    device.add(mesh)
  }
  const [object, separate] = wafer(plan.size[0] * MM, plan.size[1] * MM, 0, 0, device, 2.2)
  return {
    object,
    light: { at: [-8, 18, -9], power: 2.6, reach: 16, normalBias: 0.01 },
    views: [
      ['Whole chip', { yaw: 0.5, pitch: 0.75, far: 58, look: [0, 0, 0] }],
      ['From above', { yaw: 0, pitch: 1.52, far: 58, look: [0, 0, 0] }],
      ['Group mark', { yaw: 0.25, pitch: 0.8, far: 9, look: [-9.6, 0, -5] }],
    ],
    closest: 0.4,
    farthest: 80,
    update({ open, value }) {
      for (const name in layouts) layouts[name].travel.value = stroke(name, value)
      separate(open)
    },
  }
}

// Where to look on each layout, in millimetres: the comb teeth, the springs and, where there is one, the lock.
const PLACES = {
  a: { teeth: [1.2, 0.08, -1.2], springs: [0, 0, -2.1] },
  b: { teeth: [0.86, 0.08, -1.2], springs: [0.55, 0, -3.1] },
  c: { teeth: [1.2, 0.08, -1.2], springs: [0, 0, -2.1], lock: [3.2, 0, 0] },
  d: { teeth: [0.86, 0.08, -1.2], springs: [0.55, 0, -3.1], lock: [1.5, 0, -3.2] },
}

export default async function device(base, layout) {
  if (layout === 'chip') return chip(base)
  const data = await read(base, `device-${layout}`)
  const [left, bottom, right, top] = data.size.map((v) => v * MM)
  const travel = { value: 0 }
  const group = new THREE.Group().add(...build(data, travel, true))
  const middle = (left + right) / 2
  const [object, separate] = wafer(right - left, top - bottom, middle, -(top + bottom) / 2, group, 1)
  const { teeth, springs, lock } = PLACES[layout]
  const wide = right - left > 6 ? 1.2 : 1
  return {
    object,
    light: { at: [-3.5, 8, -4], power: 2.6, reach: 6.2, normalBias: 0.004 },
    // The tour on the project page: whole device, comb, springs, layers, anchors.
    poses: [
      { yaw: 0.62, pitch: 0.62, far: 15.5, look: [0, 0, 0] },
      { yaw: 0.5, pitch: 0.5, far: 1.35, look: teeth },
      { yaw: 0.42, pitch: 0.56, far: 4.4, look: springs },
      { yaw: 0.66, pitch: 0.46, far: 19, look: [0, 0.1, 0], open: 1 },
      { yaw: 0.1, pitch: 0.95, far: 3.4, look: [0, 0, 2.35] },
    ],
    views: [
      ['Whole device', { yaw: 0.62, pitch: 0.7, far: 23 * wide, look: [middle, 0, 0] }],
      ['Comb teeth', { yaw: 0.5, pitch: 0.5, far: 1.35, look: teeth }],
      ['Springs', { yaw: 0.42, pitch: 0.62, far: 5, look: springs }],
      ...(lock ? [['Lock', { yaw: 0.3, pitch: 0.75, far: layout === 'c' ? 7 : 5, look: lock }]] : []),
      ['From above', { yaw: 0, pitch: 1.52, far: 25 * wide, look: [middle, 0, 0] }],
    ],
    closest: 0.25,
    farthest: 40,
    update({ open, value }) {
      travel.value = stroke(layout, value)
      separate(open)
    },
  }
}
