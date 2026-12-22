import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { STAGE_NAMES } from '../data/stageNames'
import { observeVisibility } from '../utils/observeVisibility'
import './ShowcaseMotionArt.css'

const ProductStack = lazy(() => import('./ProductStack'))
const ShowcaseScene = lazy(() => import('./ShowcaseScene'))
const stages = STAGE_NAMES.creator

export default function ShowcaseMotionArt({ division = 'development' }) {
  if (division === 'creator') return <StoryboardWipe />
  return (
    <Suspense fallback={<div className="showcase-placeholder" />}><ProductStack /></Suspense>
  )
}

function StoryboardWipe() {
  const root = useRef(null)
  const canvas = useRef(null)
  const motion = useRef(null)
  const [stage, setStage] = useState(0)

  // One value drives everything: how much of the sketch has become the finished work
  useEffect(() => {
    const state = { p: 0.02 }
    let onScreen = false
    let scrubbing = false
    let tween

    const draw = () => {
      if (!root.current) return
      root.current.style.setProperty('--p', state.p)
      setStage(Math.min(stages.length - 1, Math.floor(state.p * stages.length)))
    }
    const move = (p, vars) => {
      tween?.kill()
      tween = gsap.to(state, { p, onUpdate: draw, ...vars })
    }
    const build = (delay = 0) => move(1, { duration: 9 * (1 - state.p), ease: 'none', delay, onComplete: restart })
    const restart = () => move(0.02, { duration: 1.6, ease: 'power3.inOut', delay: 2.5, onComplete: () => build(0.6) })
    draw()

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.p = 0.55
      draw()
    } else {
      motion.current = {
        scrub: (p) => { scrubbing = true; move(p, { duration: 0.45, ease: 'power3' }) },
        release: () => { scrubbing = false; if (onScreen) build(0.8) },
      }
    }

    const stopObserving = observeVisibility(canvas.current, (visible) => {
      onScreen = visible
      if (!motion.current || scrubbing) return
      if (visible) build(0.4)
      else tween?.kill()
    })

    return () => {
      stopObserving()
      tween?.kill()
      motion.current = null
    }
  }, [])

  function scrub(event) {
    if (event.pointerType !== 'mouse') return
    const box = canvas.current.getBoundingClientRect()
    motion.current?.scrub(gsap.utils.clamp(0, 1, (event.clientX - box.left) / box.width))
  }

  return (
    <div className="showcase-card" ref={root}>
      <div className="showcase-card__canvas" ref={canvas} role="img" onPointerMove={scrub}
        onPointerLeave={() => motion.current?.release()}
        aria-label="A pencil storyboard turning into finished videos in three formats">
        <Suspense fallback={null}><ShowcaseScene /></Suspense>
        <span className="showcase-card__divider" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </div>

      <div className="showcase-card__progress" aria-hidden="true">
        <div className="showcase-card__ticks">
          {stages.map((name, i) => <span key={name} className={i <= stage ? 'is-done' : undefined} />)}
        </div>
        <p className="showcase-card__stage">
          <strong>{stages[stage]}</strong>
          <span>Stage {stage + 1} of {stages.length}</span>
        </p>
      </div>
    </div>
  )
}
