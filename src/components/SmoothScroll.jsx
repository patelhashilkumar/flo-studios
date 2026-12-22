import { useLayoutEffect } from 'react'
import Lenis from 'lenis'
import { prefersReducedMotion } from '../utils/prefersReducedMotion'

export default function SmoothScroll({ children }) {
  // Layout effect, so page components can subscribe to window.__lenis in their own effects
  useLayoutEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      (prefersReducedMotion() ||
       window.matchMedia('(pointer: coarse)').matches)
    ) {
      return undefined
    }

    const lenis = new Lenis({
      // Continuous damping: successive wheel ticks blend instead of restarting a timed ease
      lerp: 0.07,
      smoothWheel: true,
    })
    window.__lenis = lenis

    let rafId
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
      }
      delete window.__lenis
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
