import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { observeVisibility } from '../utils/observeVisibility'
import { STACK_LAYERS } from '../data/stackLayers'
import StackArt from './StackArt'
import './DivisionStack.css'
import { prefersReducedMotion } from '../utils/prefersReducedMotion'

const TOP = 3

export default function DivisionStack({ division }) {
  const layers = STACK_LAYERS[division]
  const root = useRef(null)
  const tilt = useRef(null)
  const timer = useRef(null)
  const [active, setActive] = useState(TOP)
  const [held, setHeld] = useState(false)
  const [running, setRunning] = useState(false)

  // Lift the layers apart the first time the stack is seen
  useEffect(() => {
    const el = root.current
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.set(el, { '--gap': 2 })
      tilt.current = {
        x: gsap.quickTo(el, '--tilt-x', { duration: 0.9, ease: 'power3' }),
        z: gsap.quickTo(el, '--tilt-z', { duration: 0.9, ease: 'power3' }),
      }
    })
    let opened = false
    const stop = observeVisibility(el, (visible) => {
      setRunning(visible)
      if (!visible || opened) return
      opened = true
      ctx.add(() => { gsap.to(el, { '--gap': 11, duration: 1.8, delay: 0.25, ease: 'expo.out' }) })
    }, 0.35)
    return () => {
      stop()
      tilt.current = null
      ctx.revert()
    }
  }, [])

  // Walk down through the layers until the visitor picks one
  useEffect(() => {
    if (!running || held) return
    timer.current = setInterval(() => setActive((i) => (i === 0 ? TOP : i - 1)), 2600)
    return () => clearInterval(timer.current)
  }, [running, held])

  function lean(event) {
    if (event.pointerType !== 'mouse') return
    const box = root.current.getBoundingClientRect()
    tilt.current?.x(((event.clientY - box.top) / box.height - 0.5) * -10)
    tilt.current?.z(((event.clientX - box.left) / box.width - 0.5) * 16)
  }

  function settle() {
    tilt.current?.x(0)
    tilt.current?.z(0)
    setHeld(false)
  }

  const pick = (index) => {
    setHeld(true)
    setActive(index)
  }

  return (
    <div className={`division-stack${running ? ' is-running' : ''}`} ref={root} onPointerMove={lean} onPointerLeave={settle}>
      <div className="division-stack__scene" aria-hidden="true">
        <div className="division-stack__plane">
          {layers.map(({ id }, i) => (
            <div key={id} className={`division-stack__layer is-${id}${active === i ? ' is-active' : ''}${i > active ? ' is-above' : ''}`} style={{ '--i': i }}>
              <i /><i /><i />
              <svg viewBox="0 0 320 210" focusable="false"><StackArt id={id} /></svg>
            </div>
          ))}
        </div>
      </div>

      <ul className="division-stack__list">
        {layers.map((layer, i) => (
          <li key={layer.id}>
            <button type="button" className={`is-${layer.id}`} aria-pressed={active === i}
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') pick(i) }}
              onFocus={() => pick(i)} onBlur={() => setHeld(false)} onClick={() => pick(i)}>
              <strong>{layer.name}</strong>
              <span>{layer.detail}</span>
            </button>
          </li>
        )).reverse()}
      </ul>
    </div>
  )
}
