/**
 * A sheet of paper folded into a dart. Every crease of a dart passes through the nose, so each
 * half of the sheet is a fan of flat facets hinged along rays from that one point.
 */
export const SHEET = { width: 2, height: 2.8 }

const DEG = Math.PI / 180
const BODY = 7.5 // angle of the keel, measured at the nose
const CREASES = [0, BODY, 22.5, 45 - BODY, 45, 45 + BODY, 67.5, 90 - BODY, 90]

const ray = (deg) => [Math.sin(deg * DEG), -Math.cos(deg * DEG), 0]
const apply = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z,
  m[3] * x + m[4] * y + m[5] * z,
  m[6] * x + m[7] * y + m[8] * z,
]
const multiply = (a, b) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]))

function rotation([x, y, z], deg) {
  const c = Math.cos(deg * DEG)
  const s = Math.sin(deg * DEG)
  const t = 1 - c
  return [
    t * x * x + c, t * x * y - s * z, t * x * z + s * y,
    t * x * y + s * z, t * y * y + c, t * y * z - s * x,
    t * x * z - s * y, t * y * z + s * x, t * z * z + c,
  ]
}

// Where a ray from the nose leaves the right half of the sheet
function edgePoint(deg) {
  const [x, y] = ray(deg)
  const half = SHEET.width / 2
  const t = Math.min(x > 1e-9 ? half / x : Infinity, y < -1e-9 ? SHEET.height / -y : Infinity)
  return [x * t, y * t, 0]
}

const CORNER = Math.atan2(SHEET.width / 2, SHEET.height) / DEG
const FACETS = CREASES.slice(0, -1).map((from, i) => {
  const to = CREASES[i + 1]
  const corner = from < CORNER && CORNER < to ? [[SHEET.width / 2, -SHEET.height, 0]] : []
  return [[0, 0, 0], edgePoint(from), ...corner, edgePoint(to)]
})

/* The founder's sketch, drawn on the flat sheet and cut where it crosses a crease so each piece rides on one facet */
const SKETCH = [
  [[-0.62, -0.95], [0.62, -0.95], [0.62, -1.78], [-0.62, -1.78], [-0.62, -0.95]],
  [[-0.62, -1.12], [0.62, -1.12]],
  [[-0.5, -1.26], [-0.02, -1.26], [-0.02, -1.62], [-0.5, -1.62], [-0.5, -1.26]],
  [[-0.5, -1.62], [-0.02, -1.26]],
  [[0.12, -1.3], [0.5, -1.3]], [[0.12, -1.43], [0.42, -1.43]], [[0.12, -1.56], [0.48, -1.56]],
  [[-0.62, -2.02], [0.3, -2.02]], [[-0.62, -2.18], [0.52, -2.18]], [[-0.62, -2.34], [0.06, -2.34]],
]
const facetAt = ([x, y]) => {
  const angle = Math.atan2(Math.abs(x), -y) / DEG
  return Math.max(0, CREASES.findIndex((crease, i) => i > 0 && angle <= crease) - 1)
}
const STROKES = SKETCH.flatMap((line) => line.slice(1).flatMap((end, i) => {
  const start = line[i]
  const at = (t) => [start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t, 0]
  const steps = 200
  const pieces = []
  for (let k = 0; k < steps; k++) {
    const middle = at((k + 0.5) / steps)
    const facet = facetAt(middle)
    const side = middle[0] < 0 ? -1 : 1
    const last = pieces.at(-1)
    if (last && last.facet === facet && last.side === side) last.b = at((k + 1) / steps)
    else pieces.push({ a: at(k / steps), b: at((k + 1) / steps), facet, side })
  }
  return pieces
}))

/**
 * corners and edges are fold progress (0 to 1) for the two nose folds; wings opens the keel and wings.
 * Returns 16 facets in model space, with y towards the nose and z towards the viewer.
 */
export function foldSheet({ corners = 0, edges = 0, wings = 0 }) {
  const a = corners * 177
  const b = edges * 177
  const keel = wings * 78
  const wing = wings * -70
  const hinges = [keel, wing, b, -wing, a, wing, -b, -wing]
  let frame = [1, 0, 0, 0, 1, 0, 0, 0, 1]
  const frames = hinges.map((deg, i) => {
    frame = multiply(frame, rotation(ray(CREASES[i]), deg))
    return frame
  })

  const mirror = ([x, y, z]) => [-x, y, z]
  return [1, -1].flatMap((side) => FACETS.map((points, facet) => {
    const place = (p) => (side === 1 ? apply(frames[facet], p) : mirror(apply(frames[facet], mirror(p))))
    const corner = side === 1 ? points : points.map(mirror).reverse()
    return {
      points: corner.map(place),
      strokes: STROKES.filter((s) => s.facet === facet && s.side === side).map((s) => [place(s.a), place(s.b)]),
    }
  }))
}

/**
 * Folded layers touch, so depth alone cannot order them. These lists follow how a dart stacks,
 * bottom layer first, seen from the side the flaps fold onto.
 */
function stack(halves, { edges = 0, wings = 0 }) {
  if (wings > 0) {
    const facing = (half, order) => (half[order[0]].front ? order : [...order].reverse()).map((i) => half[i])
    const depth = (half) => half.reduce((sum, f) => sum + f.depth, 0)
    return [...halves].sort((m, n) => depth(m) - depth(n))
      .flatMap((half) => [...facing(half, [0, 7, 4, 3]), ...facing(half, [1, 6, 5, 2])])
  }
  const order = (half) => {
    if (edges === 0) return [0, 1, 2, 3, 7, 6, 5, 4]
    return half[2].front ? [0, 1, 7, 6, 2, 3, 5, 4] : [0, 1, 7, 6, 5, 4, 2, 3]
  }
  const layers = halves.map((half) => order(half).map((i) => half[i]))
  return layers[0].flatMap((facet, i) => [facet, layers[1][i]])
}

/** Turn, light and flatten the facets, in the order they should be painted. */
export function projectFacets(facets, fold, { x, y, scale, tilt, roll, heading, centre }) {
  const turn = multiply(rotation([0, 0, 1], heading), multiply(rotation([1, 0, 0], tilt), rotation([0, 1, 0], roll)))
  const eye = 9
  const toScreen = (p) => {
    const [px, py, pz] = apply(turn, [p[0], p[1] + centre, p[2]])
    const k = (scale * eye) / (eye - pz)
    return [x + px * k, y - py * k, pz]
  }
  const flat = facets.map(({ points, strokes }) => {
    const s = points.map(toScreen)
    let area = 0
    s.forEach((p, i) => {
      const q = s[(i + 1) % s.length]
      area += p[0] * q[1] - q[0] * p[1]
    })
    const [p0, p1, p2] = points.map((p) => apply(turn, p))
    const u = p1.map((v, i) => v - p0[i])
    const w = p2.map((v, i) => v - p0[i])
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    const length = Math.hypot(...n) || 1
    const light = Math.abs((n[0] * -0.35 + n[1] * 0.45 + n[2] * 0.82) / length)
    return {
      points: s,
      strokes: strokes.map((line) => line.map(toScreen)),
      front: area < 0,
      light,
      depth: s.reduce((sum, p) => sum + p[2], 0) / s.length,
    }
  })
  return stack([flat.slice(0, 8), flat.slice(8)], fold)
}
