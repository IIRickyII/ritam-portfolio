import * as THREE from 'three'
import { data } from './data.js'

const SIZE = 6 // scene units for the 1 mm square

/** One bed of grains, or with no name the three loadings in one scene that the tour moves between. */
export default async function composite(base, name) {
  const all = await data(base, 'particles')
  const packs = name ? [all[name]] : [all[60], all[70], all[80]]
  const group = new THREE.Group()

  const binder = new THREE.Mesh(new THREE.BoxGeometry(SIZE, 0.5, SIZE), new THREE.MeshPhysicalMaterial({ color: '#d98a1f', roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1 }))
  binder.position.y = -0.25
  binder.receiveShadow = true
  group.add(binder)

  // One grain: a rounded disc, the cross-section the 2D model uses.
  const grain = new THREE.LatheGeometry([[1, 0], [1, 0.66], [0.93, 0.86], [0.8, 0.97], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 36)
  const material = new THREE.MeshPhysicalMaterial({ color: '#f4f1e8', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 })
  const beds = packs.map((flat) => {
    const bed = new THREE.InstancedMesh(grain, material, flat.length / 3)
    bed.castShadow = bed.receiveShadow = true
    bed.frustumCulled = false
    group.add(bed)
    return [flat, bed]
  })

  const place = new THREE.Matrix4()
  const set = ([flat, bed], shown) => {
    bed.visible = shown > 0.001
    if (!bed.visible) return
    for (let i = 0; i < bed.count; i++) {
      const x = flat[i * 3], y = flat[i * 3 + 1], r = flat[i * 3 + 2] / 1000 * SIZE
      // A wave from one corner: each grain lands a little after its neighbour.
      const t = Math.min(Math.max(shown * 1.8 - (x + y) / 2500, 0), 1)
      const s = 1 - (1 - t) ** 3
      const tall = Math.min(r * 0.8, 0.16) + 0.02
      place.makeScale(r * s || 1e-4, tall, r * s || 1e-4).setPosition((x / 1000 - 0.5) * SIZE, (1 - s) * 1.2 - 0.01, (0.5 - y / 1000) * SIZE)
      bed.setMatrixAt(i, place)
    }
    bed.instanceMatrix.needsUpdate = true
  }

  let drawn
  return {
    object: group,
    light: { at: [-5, 6, -3], power: 2.6, reach: 5, normalBias: 0.01 },
    poses: [
      { yaw: 0.7, pitch: 0.72, far: 15, look: [0, 0, 0] },
      { yaw: 0.35, pitch: 0.5, far: 5.2, look: [0.6, 0, 0.5] },
      { yaw: 0, pitch: 1.5, far: 14.5, look: [0, 0, 0] },
    ],
    views: [
      ['Whole sample', { yaw: 0.7, pitch: 0.72, far: 18, look: [0, 0, 0] }],
      ['Between the grains', { yaw: 0.35, pitch: 0.3, far: 2.6, look: [0.6, 0.05, 0.5] }],
      ['From above', { yaw: 0, pitch: 1.52, far: 17.5, look: [0, 0, 0] }],
    ],
    closest: 0.6,
    farthest: 26,
    update({ value }) {
      if (name) value = 0
      if (value === drawn) return
      drawn = value
      beds.forEach((bed, i) => set(bed, Math.max(1 - Math.abs(value - i), 0)))
    },
  }
}
