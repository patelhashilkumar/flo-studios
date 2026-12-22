/* Easing and folding maths for the contact form's envelope animation */

export const clamp = (n) => Math.max(0, Math.min(1, n))
export const range = (n, a, b) => clamp((n - a) / (b - a))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (t) => t * t * (3 - 2 * t)
export const soft = (t) => t * t * t * (t * (t * 6 - 15) + 10)

export function mix(n, stops, values, easing = smooth) {
  if (n <= stops[0]) return values[0]
  for (let i = 1; i < stops.length; i++) {
    if (n <= stops[i]) {
      return lerp(values[i - 1], values[i], easing(range(n, stops[i - 1], stops[i])))
    }
  }
  return values[values.length - 1]
}

export function pose(p, width) {
  const unit = width / 600
  if (p <= 0.46) {
    return {
      x: 0,
      y: mix(p, [0, 0.18, 0.35, 0.4, 0.426, 0.46], [0, -12, -3, 0, 1.2, 0], soft),
      rotate: mix(p, [0, 0.18, 0.36, 0.46], [0, -2, -1, -2], soft),
      scale: mix(p, [0, 0.09, 0.32, 0.4, 0.426, 0.46], [1, 0.99, 0.62, 0.62, 0.617, 0.62], soft),
      rx: mix(p, [0, 0.18, 0.38, 0.46], [0, 14, 0, 0], soft),
      ry: 0
    }
  }
  return {
    x: mix(p, [0.46, 0.49, 0.61, 0.8], [0, 0, -110, 158]) * unit,
    y: mix(p, [0.46, 0.49, 0.61, 0.8], [0, 0, 43, -15]) * unit,
    rotate: mix(p, [0.46, 0.61, 0.8], [-2, 7, 7]),
    scale: mix(p, [0.46, 0.49, 0.61], [0.62, 0.62, 0.34]),
    rx: mix(p, [0.46, 0.61, 0.8], [3, 55, 55]),
    ry: mix(p, [0.46, 0.61, 0.8], [0, 52, 52])
  }
}

export function postalSideFold(degrees, right) {
  const theta = (degrees * Math.PI) / 180
  const hingeX = right ? 1000 : 0
  const points = right
    ? [
        [1000, 0],
        [450, 318],
        [1000, 600]
      ]
    : [
        [0, 0],
        [550, 318],
        [0, 600]
      ]
  return (
    points
      .map(([x, y], i) => {
        const dx = x - hingeX
        const depth = -dx * Math.sin(theta)
        const perspective = 1800 / (1800 - depth)
        return `${i ? 'L' : 'M'}${hingeX + dx * Math.cos(theta) * perspective},${
          300 + (y - 300) * perspective
        }`
      })
      .join(' ') + ' Z'
  )
}

export function postalTopFold(degrees) {
  const theta = (degrees * Math.PI) / 180
  return (
    [
      [0, 0],
      [1000, 0],
      [520, 390],
      [500, 398],
      [480, 390]
    ]
      .map(([x, y], i) => {
        const perspective = 1800 / (1800 - y * Math.sin(theta))
        return `${i ? 'L' : 'M'}${500 + (x - 500) * perspective},${y * Math.cos(theta) * perspective}`
      })
      .join(' ') + ' Z'
  )
}
