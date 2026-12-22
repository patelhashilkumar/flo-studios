// Repeatable wobble, so pencil lines look hand-drawn but never change between renders
const wobble = (seed) => {
  const n = Math.sin(seed * 127.1) * 43758.5453
  return (n - Math.floor(n) - 0.5) * 2
}

export function sketchLine(x1, y1, x2, y2) {
  const seed = x1 * 3 + y1 * 7 + x2 * 11 + y2 * 13
  const stroke = (pass) => {
    const j = (k) => (wobble(seed + pass * 31 + k) * 1.7).toFixed(1)
    const mx = (x1 + x2) / 2 + +j(5) * 1.4
    const my = (y1 + y2) / 2 + +j(6) * 1.4
    return `M${(x1 + +j(1)).toFixed(1)} ${(y1 + +j(2)).toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 + +j(3)).toFixed(1)} ${(y2 + +j(4)).toFixed(1)}`
  }
  return stroke(1) + stroke(2)
}

export function sketchRect(x, y, w, h) {
  const o = 3 // corners overshoot slightly, as they do on paper
  return [
    sketchLine(x - o, y, x + w + o, y),
    sketchLine(x + w, y - o, x + w, y + h + o),
    sketchLine(x + w + o, y + h, x - o, y + h),
    sketchLine(x, y + h + o, x, y - o),
  ].join('')
}
