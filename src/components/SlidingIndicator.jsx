import { useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from '../utils/prefersReducedMotion'

const HANDOVER_MS = 120
const lastPositions = new Map()

// The highlight behind the selected button. When another button in the same group takes over,
// the new highlight starts where the old one was and slides into place.
export default function SlidingIndicator({ group, className }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    const to = el.getBoundingClientRect()
    const from = lastPositions.get(group)
    let slide
    if (from && performance.now() - from.time < HANDOVER_MS && to.width && to.height && !prefersReducedMotion()) {
      slide = el.animate?.(
        [
          {
            transformOrigin: '0 0',
            transform: `translate(${from.rect.left - to.left}px, ${from.rect.top - to.top}px) scale(${from.rect.width / to.width}, ${from.rect.height / to.height})`,
          },
          { transformOrigin: '0 0', transform: 'none' },
        ],
        { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      )
    }
    return () => {
      lastPositions.set(group, { rect: el.getBoundingClientRect(), time: performance.now() })
      slide?.cancel()
    }
  }, [group])

  return <span ref={ref} className={className} aria-hidden="true" />
}
