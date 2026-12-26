import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../utils/prefersReducedMotion'

export const clamp01 = (v) => Math.min(1, Math.max(0, v))
export const span = (p, from, to) => clamp01((p - from) / (to - from))
export const easeOut = (t) => 1 - (1 - t) ** 3
export const ease = (t) => t * t * (3 - 2 * t)

/**
 * Drives a pinned scene from the scroll position. `draw` gets 0 to 1, eased every frame so wheel steps
 * never look jumpy. With reduced motion it is called once with 1, the finished picture.
 */
export function useScrub(draw) {
  const section = useRef(null)
  const latest = useRef(draw)
  useEffect(() => { latest.current = draw })

  useEffect(() => {
    if (prefersReducedMotion()) {
      latest.current(1)
      return undefined
    }
    let raf = 0
    let current
    let target = 0
    const read = () => {
      const box = section.current.getBoundingClientRect()
      return clamp01(-box.top / Math.max(1, box.height - window.innerHeight))
    }
    const tick = () => {
      current += (target - current) * 0.14
      if (Math.abs(target - current) < 0.0004) current = target
      latest.current(current)
      raf = current === target ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      target = read()
      if (!raf && target !== current) raf = requestAnimationFrame(tick)
    }
    const redraw = () => { target = read(); latest.current(current) ; wake() }
    current = target = read()
    latest.current(current)
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', redraw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', redraw)
    }
  }, [])

  return section
}

/** Sizes a canvas to its box, sharp on dense screens, and returns a context measured in CSS pixels. */
export function fitCanvas(canvas) {
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  return { ctx, width, height }
}

/** Repeatable random numbers, so generated artwork looks the same on every visit. */
export function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}
