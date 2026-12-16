import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)

/**
 * A dark studio with soft boxes, so metal edges have something to reflect. `around` adds a wide
 * wall of light behind the object, for a camera that can come from any height.
 */
const studio = (renderer, around) => {
  const room = new THREE.Scene()
  const box = (color, power, size, at) => {
    const light = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    light.position.set(...at)
    light.lookAt(0, 0, 0)
    room.add(light)
  }
  room.background = new THREE.Color(around ? '#1a2740' : '#0a1120')
  if (around) box('#dfe9ff', 1.5, [26, 7], [0, 4, -9])
  box('#ffffff', 9, [7, 3], [0, 8, -3])
  box('#8ec5ff', 5, [3, 8], [-8, 2, 1])
  box('#ffe2b0', 4, [2.5, 6], [8, 3, 3])
  box('#ffffff', 2.5, [8, 1], [0, 1.5, -9])
  const pmrem = new THREE.PMREMGenerator(renderer)
  const texture = pmrem.fromScene(room, 0.03).texture
  pmrem.dispose()
  return texture
}

/**
 * Owns the renderer, the light and a damped camera. A scene gives it an object, a list of
 * poses (one per chapter) and an update(); everything eases towards its target every frame,
 * and drawing stops as soon as nothing moves.
 */
export class Stage {
  constructor(canvas, { object, poses, update, light }, around = false) {
    this.poses = poses
    this.update = update
    this.progress = 0
    this.value = 0
    this.drag = { x: 0, y: 0 }
    this.now = null
    this.visible = true

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap

    this.scene = new THREE.Scene()
    this.scene.environment = studio(this.renderer, around)
    this.scene.add(object)
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100)

    const key = new THREE.DirectionalLight('#fff4e0', light.power)
    key.position.set(...light.at)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.bias = -0.0002
    key.shadow.normalBias = light.normalBias ?? 0.004
    Object.assign(key.shadow.camera, { left: -light.reach, right: light.reach, top: light.reach, bottom: -light.reach, near: 0.1, far: 40 })
    this.scene.add(key)

    this.sizes = new ResizeObserver(() => this.resize())
    this.sizes.observe(canvas)
    this.seen = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; this.wake() })
    this.seen.observe(canvas)
    this.resize()
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.portrait = w / h < 0.9
    this.camera.clearViewOffset()
    this.frameFor(w, h)
    this.camera.updateProjectionMatrix()
    this.wake()
  }

  /** Words sit at the left on a wide screen and at the top on a narrow one, as in index.css; keep the object clear of them. */
  frameFor(w, h) {
    if (w < 900) this.camera.setViewOffset(w, h, 0, -h * 0.07, w, h)
    else this.camera.setViewOffset(w, h, -w * 0.13, 0, w, h)
  }

  /** The pose at the current scroll position, between two chapters. */
  target() {
    const last = this.poses.length - 1
    const at = Math.min(Math.max(this.progress, 0), last)
    const i = Math.min(Math.floor(at), Math.max(last - 1, 0))
    const a = this.poses[i], b = this.poses[Math.min(i + 1, last)]
    const t = ease(at - i)
    // A narrow screen needs more distance, most of all where the whole object is in view.
    const reach = ({ far }) => far * (this.portrait ? (far > 10 ? 2.25 : 1.8) : 1)
    return { yaw: mix(a.yaw, b.yaw, t) + this.drag.x, pitch: Math.min(Math.max(mix(a.pitch, b.pitch, t) + this.drag.y, 0.06), 1.52),
      far: mix(reach(a), reach(b), t), x: mix(a.look[0], b.look[0], t), y: mix(a.look[1], b.look[1], t), z: mix(a.look[2], b.look[2], t),
      open: mix(a.open ?? 0, b.open ?? 0, t), value: this.value }
  }

  set(changes) { Object.assign(this, changes); this.wake() }

  wake() {
    if (this.frame || !this.visible || this.gone) return
    this.last = performance.now()
    this.frame = requestAnimationFrame((time) => this.tick(time))
  }

  tick(time) {
    this.frame = 0
    if (!this.visible || this.gone) return
    const goal = this.target()
    const step = Math.min((time - this.last) / 1000, 0.05)
    this.last = time
    const k = !this.now || still() ? 1 : 1 - Math.exp(-step * 6)
    this.now ??= { ...goal }
    let moving = false
    for (const key in goal) {
      const gap = goal[key] - this.now[key]
      this.now[key] += gap * k
      if (Math.abs(gap) > 1e-4) moving = true
      else this.now[key] = goal[key]
    }
    this.draw(this.now)
    if (moving || this.busy) this.frame = requestAnimationFrame((next) => this.tick(next))
  }

  draw({ yaw, pitch, far, x, y, z, ...rest }) {
    this.update(rest)
    this.camera.position.set(x + far * Math.sin(yaw) * Math.cos(pitch), y + far * Math.sin(pitch), z + far * Math.cos(yaw) * Math.cos(pitch))
    this.camera.lookAt(x, y, z)
    this.renderer.render(this.scene, this.camera)
  }

  destroy() {
    this.gone = true
    cancelAnimationFrame(this.frame)
    this.sizes.disconnect()
    this.seen.disconnect()
    this.scene.traverse((node) => { node.geometry?.dispose(); [node.material].flat().forEach((m) => m?.dispose()) })
    this.scene.environment.dispose()
    this.renderer.dispose()
  }
}

/** The same stage in the visitor's hands: turn, zoom and move freely, or fly to a named view. */
export class FreeStage extends Stage {
  constructor(canvas, parts) {
    super(canvas, parts, true)
    this.open = 0
    this.controls = new OrbitControls(this.camera, canvas)
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.07, zoomToCursor: true, rotateSpeed: 0.7, zoomSpeed: 0.8, minDistance: parts.closest, maxDistance: parts.farthest * (this.portrait ? 2 : 1) })
    this.controls.addEventListener('start', () => { this.flight = null })
    this.controls.addEventListener('change', () => this.wake())
    this.place(parts.views[0][1])
    this.wake()
  }

  /** Clear of the panels: to the right and up on a wide screen, centred between them on a phone. */
  frameFor(w, h) {
    if (w >= 900) this.camera.setViewOffset(w, h, -w * 0.115, h * 0.085, w, h)
    else this.camera.setViewOffset(w, h, 0, h * 0.02, w, h)
  }

  target() { return { open: this.open, value: this.value } }

  /** Where a view puts the camera. A narrow screen needs more distance for a whole object. */
  spot({ yaw, pitch, far, look }) {
    const at = new THREE.Vector3(...look)
    const reach = far * (this.portrait ? 1.9 : 1)
    return { at, from: new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(reach).add(at) }
  }

  place(view) {
    const { at, from } = this.spot(view)
    this.camera.position.copy(from)
    this.controls.target.copy(at)
    this.controls.update()
  }

  /** Flies along an arc: the turn, the distance and the point looked at each ease on their own. */
  fly(view) {
    if (still()) { this.place(view); this.wake(); return }
    const { at, from } = this.spot(view)
    const round = (camera, centre) => new THREE.Spherical().setFromVector3(camera.clone().sub(centre))
    const a = round(this.camera.position, this.controls.target), b = round(from, at)
    b.theta = a.theta + Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta))
    this.flight = { a, b, start: this.controls.target.clone(), end: at, t: 0 }
    this.wake()
  }

  /** For the buttons and the arrow keys. */
  nudge({ turn = 0, tilt = 0, zoom = 1 }) {
    this.flight = null
    this.glide ??= { theta: 0, phi: 0, log: 0 }
    this.glide.theta += turn
    this.glide.phi += tilt
    this.glide.log += Math.log(zoom)
    this.wake()
  }

  tick(time) {
    const step = Math.min((time - this.last) / 1000, 0.05)
    if (this.flight) {
      const { a, b, start, end } = this.flight
      this.flight.t = Math.min(this.flight.t + step / 1.3, 1)
      const t = this.flight.t < 0.5 ? 4 * this.flight.t ** 3 : 1 - (-2 * this.flight.t + 2) ** 3 / 2
      const now = new THREE.Spherical(Math.exp(mix(Math.log(a.radius), Math.log(b.radius), t)), mix(a.phi, b.phi, t), mix(a.theta, b.theta, t))
      this.controls.target.lerpVectors(start, end, t)
      this.camera.position.setFromSpherical(now).add(this.controls.target)
      if (this.flight.t === 1) this.flight = null
    }
    if (this.glide) {
      const share = still() ? 1 : 1 - Math.exp(-step * 9)
      const now = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target))
      now.theta += this.glide.theta * share
      now.phi = Math.min(Math.max(now.phi + this.glide.phi * share, 0.02), Math.PI - 0.02)
      now.radius = Math.min(Math.max(now.radius * Math.exp(this.glide.log * share), this.controls.minDistance), this.controls.maxDistance)
      this.camera.position.setFromSpherical(now).add(this.controls.target)
      for (const key in this.glide) this.glide[key] *= 1 - share
      if (Math.abs(this.glide.theta) + Math.abs(this.glide.phi) + Math.abs(this.glide.log) < 1e-3) this.glide = null
    }
    this.busy = Boolean(this.flight || this.glide) | this.controls.update()
    super.tick(time)
  }

  draw(values) {
    this.update(values)
    // The studio turns with the camera, so a model is well lit from every side.
    this.scene.environmentRotation.y = this.controls.getAzimuthalAngle()
    // Keep the clipping planes close to the object: the oxide is only 2 µm thick.
    const far = this.camera.position.distanceTo(this.controls.target)
    this.camera.near = far * 0.02
    this.camera.far = far * 4 + 60
    this.camera.updateProjectionMatrix()
    this.renderer.render(this.scene, this.camera)
  }

  destroy() {
    this.controls.dispose()
    super.destroy()
  }
}
