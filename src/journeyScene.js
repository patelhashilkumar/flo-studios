import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, EdgesGeometry, Euler, Fog, Group, InstancedMesh, Line, LineBasicMaterial, LineDashedMaterial,
  LineSegments, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry,
  Quaternion, RingGeometry, Scene, SphereGeometry, Vector3, WebGLRenderer, ACESFilmicToneMapping,
} from 'three'

const FOV = 46
const CARD_DISTANCE = 13.5
const TOWER_SCALE = 0.38
const FLAT = [-Math.PI / 2, 0, 0]
const MILESTONES = [0.10, 0.36, 0.63, 0.88]

const curve = new CatmullRomCurve3([
  new Vector3(0, 3, 0),
  new Vector3(-6, 1, -14),
  new Vector3(6, -2, -28),
  new Vector3(-5, -5, -42),
  new Vector3(0, -8, -56),
  new Vector3(4, -12, -78),
], false, 'catmullrom', 0.5)

const cylinder = (...args) => new CylinderGeometry(...args)
const matte = (color, roughness, metalness, extra) => new MeshStandardMaterial({ color, roughness, metalness, ...extra })
const glow = (color, opacity) => new MeshBasicMaterial({ color, transparent: true, opacity })

/* Air traffic control tower: [geometry, material, height, rotation]. See-through parts are listed back to front */
function towerParts() {
  const navy = '#0f172a'
  const slate = '#334155'
  const parts = [
    [new RingGeometry(0, 1.8, 32), glow(navy, 0.14), 0.01, FLAT],
    [cylinder(1.5, 1.6, 0.08, 32), matte(navy, 0.4, 0.2), 0.04],
    [new RingGeometry(1.15, 1.25, 32), glow('#ffffff', 0.45), 0.09, FLAT],
    [cylinder(0.72, 0.95, 0.36, 32), matte('#e2e8f0', 0.3, 0.1), 0.26],
    [cylinder(0.54, 0.72, 0.12, 32), matte('#1e293b', 0.25, 0.35), 0.46],
    [cylinder(0.36, 0.48, 3.3, 32), matte('#f8fafc', 0.2, 0.08), 2.15],
    [new BoxGeometry(0.06, 3.25, 0.52), matte('#e11d48', 0.25, 0.1), 2.15],
    [cylinder(0.44, 0.44, 0.08, 32), matte(slate, 0.2, 0.4), 2.3],
    [cylinder(1.05, 0.36, 0.65, 32), matte('#1e293b', 0.25, 0.4), 3.95],
    [cylinder(1.22, 1.05, 0.1, 32), matte(navy, 0.2, 0.5), 4.3],
    [cylinder(1.2, 1.2, 0.16, 32, 1, true), matte('#64748b', 0.3, 0.6, { wireframe: true }), 4.42],
    [cylinder(0.45, 0.45, 0.35, 16), glow('#38bdf8', 0.3), 4.65],
    [cylinder(1.18, 0.96, 0.78, 32), matte('#0b132b', 0.05, 0.92, { transparent: true, opacity: 0.88 }), 4.75],
    [cylinder(1.34, 1.18, 0.16, 32), matte('#f8fafc', 0.2, 0.08), 5.2],
    [cylinder(1.28, 1.28, 0.04, 32), matte('#e11d48', 0.2, 0.1), 5.14],
    [cylinder(0.88, 1.05, 0.22, 32), matte(slate, 0.25, 0.4), 5.38],
    [new SphereGeometry(0.24, 24, 24), matte('#ffffff', 0.15, 0.05), 5.62],
    [cylinder(0.02, 0.035, 0.75, 12), matte('#94a3b8', 0.15, 0.8), 6.05],
  ].map(([geometry, material, y, rotation = [0, 0, 0]]) => ({ geometry, material, places: [[0, y, 0]], rotation }))

  // Eight window mullions around the glass cab
  parts.push({
    geometry: new BoxGeometry(0.045, 0.79, 0.045),
    material: matte(slate, 0.25, 0.5),
    places: Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * Math.PI * 2) * 1.07, 4.75, Math.sin((i / 8) * Math.PI * 2) * 1.07]),
    rotation: [0, 0, 0],
  })
  return parts
}

/* One draw call per part covers all four towers */
function addTowers(scene, positions) {
  const size = new Vector3(TOWER_SCALE, TOWER_SCALE, TOWER_SCALE)
  const towers = positions.map((p) => new Matrix4().compose(p, new Quaternion(), size))
  const one = new Vector3(1, 1, 1)
  for (const { geometry, material, places, rotation } of towerParts()) {
    const mesh = new InstancedMesh(geometry, material, towers.length * places.length)
    const turn = new Quaternion().setFromEuler(new Euler(...rotation))
    towers.forEach((tower, t) => places.forEach((place, i) => {
      const local = new Matrix4().compose(new Vector3(...place), turn, one)
      mesh.setMatrixAt(t * places.length + i, local.premultiply(tower))
    }))
    scene.add(mesh)
  }

  const bulb = new SphereGeometry(0.08, 16, 16)
  const flare = new SphereGeometry(0.22, 16, 16)
  return positions.map((p) => {
    const tower = new Group()
    tower.position.copy(p)
    tower.scale.copy(size)
    const beacon = new Mesh(bulb, glow('#ef4444', 0.95))
    const halo = new Mesh(flare, glow('#f43f5e', 0.2))
    beacon.position.y = 6.46
    halo.position.y = 6.46
    tower.add(beacon, halo)
    scene.add(tower)
    return { beacon, halo }
  })
}

function shape(points, faces) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

/* Origami paper plane: nose, swept wings, folded keel and crease lines */
function addPlane(scene) {
  const body = shape([
    0, 0, 2.75, 0, 0.06, -1.95, 2.05, 0.35, -1.95, -2.05, 0.35, -1.95, 0.55, 0.12, -1.95,
    -0.55, 0.12, -1.95, 0, -0.42, -1.95, 0, -0.46, -0.25, 0, -0.12, 1.85,
  ], [0, 2, 4, 0, 4, 1, 0, 5, 3, 0, 1, 5, 0, 1, 6, 0, 6, 7, 0, 7, 8, 0, 6, 1, 0, 7, 6, 0, 8, 7])
  const flaps = shape([0, 0.018, 2.72, 0, 0.075, -1.93, 0.54, 0.14, -1.93, -0.54, 0.14, -1.93], [0, 2, 1, 0, 1, 3])
  const paper = { flatShading: true, side: DoubleSide }
  const bank = new Group()
  bank.add(
    new Mesh(body, matte('#dc2626', 0.28, 0.03, paper)),
    new Mesh(flaps, matte('#f43f5e', 0.25, 0.03, paper)),
    new LineSegments(new EdgesGeometry(body, 10), new LineBasicMaterial({ color: '#881337', transparent: true, opacity: 0.75 })),
  )
  const plane = new Group()
  plane.scale.setScalar(0.74)
  plane.add(bank)
  scene.add(plane)
  return { plane, bank }
}

function addShadow(scene) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 60)
  for (const [stop, alpha] of [[0, 0.32], [0.35, 0.14], [0.7, 0.04], [1, 0]]) fade.addColorStop(stop, `rgba(15, 23, 42, ${alpha})`)
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 128, 128)
  const material = new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, opacity: 0.6, depthWrite: false })
  const shadow = new Mesh(new PlaneGeometry(2.2, 2.8), material)
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)
  return shadow
}

function addPath(scene) {
  const geometry = new BufferGeometry().setFromPoints(curve.getPoints(300))
  const dashes = new LineDashedMaterial({ color: '#94a3b8', dashSize: 1.1, gapSize: 0.65 })
  scene.add(
    new Line(geometry, new LineBasicMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.6 })),
    new Line(geometry, dashes).computeLineDistances(),
  )
  return dashes
}

/**
 * Builds the scene into container. getState returns { progress, step, card } each frame, where card is
 * the element that hovers above the current tower.
 */
export function createJourneyScene(container, getState) {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.domElement.style.display = 'block'

  const scene = new Scene()
  scene.background = new Color('#ffffff')
  scene.fog = new Fog('#ffffff', 20, 80)
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 1000)

  const key = new DirectionalLight('#ffffff', 1.4)
  key.position.set(12, 20, 10)
  const fill = new DirectionalLight('#ffffff', 0.6)
  fill.position.set(-10, 8, -10)
  scene.add(new AmbientLight('#ffffff', 1.5), key, fill)

  const stops = MILESTONES.map((fraction) => {
    const tangent = curve.getTangentAt(fraction)
    const right = new Vector3(-tangent.z, 0, tangent.x).normalize()
    const tower = curve.getPointAt(fraction).addScaledVector(right, 1.95)
    tower.y -= 1.2
    const card = tower.clone().addScaledVector(right, 0.72)
    card.y += 4.6
    return { tower, card }
  })

  const dashes = addPath(scene)
  const shadow = addShadow(scene)
  const beacons = addTowers(scene, stops.map((s) => s.tower))
  const { plane, bank } = addPlane(scene)

  const point = new Vector3()
  const tangent = new Vector3()
  const normal = new Vector3()
  const target = new Vector3()
  const look = new Vector3()
  const goal = new Vector3()
  const projected = new Vector3()
  let width = 1
  let height = 1
  let framed = false
  let previous = 0
  let cardSize = null

  function placeCard({ step, card }) {
    if (!card || width <= 768) return
    if (cardSize?.step !== step) cardSize = { step, width: card.offsetWidth, height: card.offsetHeight }
    const distance = camera.position.distanceTo(stops[step].card)
    projected.copy(stops[step].card).project(camera)
    // Grows as the tower nears, but never enough to cover the view
    const scale = Math.min(CARD_DISTANCE / (2 * Math.tan(MathUtils.degToRad(FOV) / 2) * distance), 1.4, (width * 0.46) / cardSize.width)
    const halfWidth = (cardSize.width * scale) / 2
    const halfHeight = (cardSize.height * scale) / 2
    const towerX = (projected.x * 0.5 + 0.5) * width
    const towerY = (-projected.y * 0.5 + 0.5) * height
    // Keep the whole card on screen and clear of the navigation bar, fading it once its tower has gone by
    const x = MathUtils.clamp(towerX, 16 + halfWidth, width - 16 - halfWidth)
    const y = MathUtils.clamp(towerY, 68 + halfHeight, Math.max(68 + halfHeight, height - 16 - halfHeight))
    const strayed = Math.max(Math.abs(towerX - x) / width, Math.abs(towerY - y) / height)
    card.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale}) translate(-50%, -50%)`
    card.style.opacity = MathUtils.clamp(1.6 - strayed * 5, 0, 1)
    card.style.visibility = projected.z < 1 ? 'visible' : 'hidden'
  }

  function draw(time) {
    const state = getState()
    const t = Math.min(state.progress, 0.99)
    const seconds = time / 1000
    const mobile = width < 768

    curve.getPointAt(t, point)
    curve.getTangentAt(t, tangent)
    plane.position.copy(point)
    plane.lookAt(target.copy(point).add(tangent))
    const roll = MathUtils.clamp(-tangent.x * 0.55, -0.45, 0.45)
    bank.rotation.set(MathUtils.clamp(-tangent.y * 0.35, -0.25, 0.25), 0, roll)

    shadow.position.set(point.x, point.y - 0.95, point.z)
    shadow.scale.set(0.95 * Math.max(0.65, Math.cos(roll)), 1.25, 1)
    shadow.rotation.z = -Math.atan2(tangent.x, -tangent.z)

    normal.set(-tangent.z, 0, tangent.x).normalize()
    goal.copy(point).addScaledVector(tangent, mobile ? -10.5 : -8.6).addScaledVector(normal, mobile ? 0.9 : 2.8)
    goal.y += mobile ? 6.2 : 5.4
    target.copy(point).addScaledVector(tangent, mobile ? 0.8 : 1.5).addScaledVector(normal, mobile ? 0.25 : 0.75)
    target.y += mobile ? 0.2 : 0.5
    // Follow by elapsed time, so slow and fast screens move alike
    const elapsed = framed ? Math.min(1, seconds - previous) : Infinity
    camera.position.lerp(goal, 1 - Math.exp(-8.7 * elapsed))
    look.lerp(target, 1 - Math.exp(-10 * elapsed))
    framed = true
    previous = seconds
    camera.lookAt(look)
    camera.updateMatrixWorld()

    dashes.dashOffset = -seconds * 1.5
    beacons.forEach(({ beacon, halo }, i) => {
      const pulse = i === state.step ? Math.sin(seconds * 4) * 0.5 + 0.5 : 0.25
      beacon.material.opacity = Math.max(0.2, pulse)
      halo.material.opacity = Math.max(0.05, pulse * 0.35)
      halo.scale.setScalar(0.85 + pulse * 0.35)
    })

    placeCard(state)
    renderer.render(scene, camera)
  }

  function resize() {
    width = container.clientWidth
    height = container.clientHeight
    if (!width || !height) return
    cardSize = null
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.5, Math.max(1, window.devicePixelRatio)))
    renderer.setSize(width, height)
  }

  let running = false
  let ready = false
  let disposed = false
  const update = () => renderer.setAnimationLoop(running && ready ? draw : null)

  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(container)

  // Compile shaders off the main thread, then reveal the first finished frame
  const whenReady = renderer.compileAsync(scene, camera).then(() => {
    if (disposed) return
    ready = true
    draw(performance.now())
    container.append(renderer.domElement)
    update()
  })

  return {
    whenReady,
    setRunning(value) {
      running = value
      update()
    },
    dispose() {
      disposed = true
      observer.disconnect()
      renderer.setAnimationLoop(null)
      scene.traverse((object) => {
        object.geometry?.dispose()
        object.material?.map?.dispose()
        object.material?.dispose()
        if (object.isInstancedMesh) object.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
