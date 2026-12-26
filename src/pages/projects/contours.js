import { seeded } from './scroll.js'

/** Soft random hills on a grid. */
export function terrain(cols, rows, seed) {
  const random = seeded(seed)
  const hills = Array.from({ length: Math.round((cols * rows) / 95) }, () => ({ x: random() * cols, y: random() * rows, r: 3 + random() * 9, h: random() * 2 - 0.75 }))
  return Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_, x) => hills.reduce((sum, h) => sum + h.h * Math.exp(-((x - h.x) ** 2 + (y - h.y) ** 2) / (h.r * h.r)), 0)))
}

/** Marching squares: one SVG path tracing where the ground crosses a height. */
export function contour(field, level, size) {
  let d = ''
  const at = (a, b) => (level - a) / (b - a)
  for (let y = 0; y < field.length - 1; y++) {
    for (let x = 0; x < field[0].length - 1; x++) {
      const [tl, tr, br, bl] = [field[y][x], field[y][x + 1], field[y + 1][x + 1], field[y + 1][x]]
      const cuts = []
      if (tl > level !== tr > level) cuts.push([x + at(tl, tr), y])
      if (tr > level !== br > level) cuts.push([x + 1, y + at(tr, br)])
      if (bl > level !== br > level) cuts.push([x + at(bl, br), y + 1])
      if (tl > level !== bl > level) cuts.push([x, y + at(tl, bl)])
      for (let i = 0; i + 1 < cuts.length; i += 2) d += `M${(cuts[i][0] * size).toFixed(1)} ${(cuts[i][1] * size).toFixed(1)}L${(cuts[i + 1][0] * size).toFixed(1)} ${(cuts[i + 1][1] * size).toFixed(1)}`
    }
  }
  return d
}
