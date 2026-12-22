import { useEffect, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

export function useArtworkVisibility(amount, margin) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount })
  const onScreen = useInView(ref, { margin })
  const reducedMotion = useReducedMotion()
  useEffect(() => {
    const svg = ref.current
    if (!svg?.pauseAnimations) return
    if (onScreen && !reducedMotion) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [onScreen, reducedMotion])
  return { ref, inView, onScreen }
}
