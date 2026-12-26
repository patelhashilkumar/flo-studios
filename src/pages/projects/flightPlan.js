import { seeded } from './scroll.js'

/* A small, real RRT* planner. The city and every route below are computed, not drawn by hand. */

export const CITY = { w: 30, h: 20 }
const MARGIN = 0.55
const STEP = 1.7
const NEAR = 3.4

export function buildCity() {
  const random = seeded(11)
  const blocks = []
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row < 5; row++) {
      if (random() < 0.13) continue
      const w = 1.7 + random() * 0.9
      const d = 1.5 + random() * 0.8
      blocks.push({ x: 1.4 + col * 4.15 + random() * 0.5, y: 1.2 + row * 3.8 + random() * 0.5, w, d, h: 1.1 + random() * 2.6 })
    }
  }
  return blocks
}

const blocked = (blocks, x, y) => blocks.some((b) => x > b.x - MARGIN && x < b.x + b.w + MARGIN && y > b.y - MARGIN && y < b.y + b.d + MARGIN)

function clear(blocks, a, b) {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.15)
  for (let i = 0; i <= steps; i++) if (blocked(blocks, a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps)) return false
  return true
}

/** Grows a tree from start, always keeping the cheapest way to reach each point, until it finds the goal. */
export function plan(blocks, start, goal, seed, count = 520) {
  const random = seeded(seed)
  const nodes = [{ ...start, parent: -1, cost: 0 }]
  for (let tries = 0; nodes.length < count && tries < count * 12; tries++) {
    const aim = random() < 0.06 ? goal : { x: random() * CITY.w, y: random() * CITY.h }
    let nearest = nodes[0]
    let best = Infinity
    for (const n of nodes) {
      const d = Math.hypot(n.x - aim.x, n.y - aim.y)
      if (d < best) { best = d; nearest = n }
    }
    if (best < 0.2) continue
    const reach = Math.min(1, STEP / best)
    const point = { x: nearest.x + (aim.x - nearest.x) * reach, y: nearest.y + (aim.y - nearest.y) * reach }
    if (blocked(blocks, point.x, point.y)) continue
    const around = nodes.map((n, i) => [i, Math.hypot(n.x - point.x, n.y - point.y)]).filter(([, d]) => d < NEAR)
    let parent = -1
    let cost = Infinity
    for (const [i, d] of around) if (nodes[i].cost + d < cost && clear(blocks, nodes[i], point)) { parent = i; cost = nodes[i].cost + d }
    if (parent < 0) continue
    const added = nodes.push({ ...point, parent, cost }) - 1
    for (const [i, d] of around) if (cost + d < nodes[i].cost && clear(blocks, point, nodes[i])) { nodes[i].parent = added; nodes[i].cost = cost + d }
  }
  let end = -1
  let total = Infinity
  nodes.forEach((n, i) => {
    const d = Math.hypot(n.x - goal.x, n.y - goal.y)
    if (d < NEAR * 1.5 && n.cost + d < total && clear(blocks, n, goal)) { end = i; total = n.cost + d }
  })
  const route = [goal]
  for (let i = end; i >= 0; i = nodes[i].parent) route.unshift(nodes[i])
  return { nodes, route }
}

/** Evenly spaced points along a route. */
export function resample(route, count = 120) {
  const lengths = [0]
  for (let i = 1; i < route.length; i++) lengths.push(lengths[i - 1] + Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y))
  const total = lengths[lengths.length - 1]
  let seg = 1
  return Array.from({ length: count }, (_, k) => {
    const at = (total * k) / (count - 1)
    while (seg < route.length - 1 && lengths[seg] < at) seg++
    const t = (at - lengths[seg - 1]) / (lengths[seg] - lengths[seg - 1] || 1)
    return { x: route[seg - 1].x + (route[seg].x - route[seg - 1].x) * t, y: route[seg - 1].y + (route[seg].y - route[seg - 1].y) * t }
  })
}

/** A uniform cubic B-spline through the neighbourhood of the route's corners. */
export function smooth(route, count = 120) {
  const p = [route[0], route[0], ...route, route[route.length - 1], route[route.length - 1]]
  const curve = []
  for (let i = 0; i < p.length - 3; i++) {
    for (let s = 0; s < 14; s++) {
      const t = s / 14
      const w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t ** 2 + 4, -3 * t ** 3 + 3 * t ** 2 + 3 * t + 1, t ** 3].map((v) => v / 6)
      curve.push({ x: w.reduce((sum, v, k) => sum + v * p[i + k].x, 0), y: w.reduce((sum, v, k) => sum + v * p[i + k].y, 0) })
    }
  }
  return resample(curve, count)
}
