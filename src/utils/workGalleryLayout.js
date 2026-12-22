const RATIO = 794 / 384
const SMALL_W = 0.63
const SMALL_H = 0.6

const lerp = (a, b, t) => a + (b - a) * t

// Rest briefly on each project, then ease to the next without a sudden change of speed
export function dwell(position) {
  const base = Math.floor(position)
  const t = Math.min(1, Math.max(0, (position - base - 0.08) / 0.84))
  return base + t * t * (3 - 2 * t)
}

export function stageMetrics(width, height) {
  const compact = width < 768
  const cardWidth = compact ? width - 32 : Math.min(width * 0.62, height * 0.56 * RATIO)
  return {
    compact,
    cardWidth,
    cardHeight: cardWidth / RATIO,
    gap: compact ? 40 : 13,
    centerX: compact ? width / 2 : width * 0.61,
    centerY: height / 2,
  }
}

/** Place every card for a (dwelled) position; cards wrap so the ends never look empty. */
export function layoutCards(count, position, metrics) {
  const { cardWidth, cardHeight, gap, centerY } = metrics
  const focusOf = (k) => Math.max(0, 1 - Math.abs(k - position))
  const heightOf = (k) => cardHeight * lerp(SMALL_H, 1, focusOf(k))
  const pitch = (k) => (heightOf(k) + heightOf(k + 1)) / 2 + gap
  const base = Math.floor(position)
  const shift = pitch(base) * (position - base)

  return Array.from({ length: count }, (_, i) => {
    const k = i + count * Math.round((position - i) / count)
    let offset = -shift
    for (let j = base; j < k; j++) offset += pitch(j)
    for (let j = base - 1; j >= k; j--) offset -= pitch(j)
    const focus = focusOf(k)
    return {
      focus,
      y: centerY + offset,
      width: cardWidth * lerp(SMALL_W, 1, focus),
      height: heightOf(k),
    }
  })
}
