import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { observeVisibility } from '../utils/observeVisibility'
import './ProductStack.css'

const CODE = [
  [['kw', 'export async function '], ['fn', 'createBooking'], ['tx', '(req) {']],
  [['kw', '  const '], ['tx', 'slot = '], ['kw', 'await '], ['fn', 'findSlot'], ['tx', '(req.body)']],
  [['kw', '  if '], ['tx', '(!slot) '], ['kw', 'return '], ['fn', 'conflict'], ['tx', '()']],
  [['kw', '  await '], ['tx', 'db.bookings.'], ['fn', 'insert'], ['tx', '(slot)']],
  [['kw', '  await '], ['fn', 'notify'], ['tx', '(slot.owner, '], ['st', "'confirmed'"], ['tx', ')']],
  [['kw', '  return '], ['fn', 'json'], ['tx', '(slot, { status: '], ['nu', '201'], ['tx', ' })']],
  [['tx', '}']],
]

function InterfaceArt() {
  return (
    <>
      <rect width="320" height="210" fill="#fff" />
      <rect width="72" height="210" fill="#f1f3fb" />
      <circle cx="24" cy="24" r="8" fill="#3d5afe" />
      {[52, 74, 96, 118].map((y, i) => <rect key={y} x="16" y={y} width={i ? 34 : 42} height="8" rx="4" fill={i ? '#c9d0e6' : '#3d5afe'} />)}
      <rect x="90" y="18" width="84" height="12" rx="6" fill="#141827" />
      <rect x="256" y="14" width="48" height="20" rx="10" fill="#141827" />
      <rect x="90" y="46" width="214" height="86" rx="10" fill="#eef1ff" />
      <path d="M90 112C116 104 128 82 152 86s34 26 58 10 40-38 94-34v60a10 10 0 0 1-10 10H100a10 10 0 0 1-10-10z" fill="#c3cdff" />
      <path d="M90 112C116 104 128 82 152 86s34 26 58 10 40-38 94-34" fill="none" stroke="#3d5afe" strokeWidth="4" />
      <circle cx="232" cy="78" r="6" fill="#fff" stroke="#3d5afe" strokeWidth="4" />
      {['#ff8a5c', '#ffc94d', '#35c7a0'].map((fill, i) => <rect key={fill} x={90 + i * 74} y="146" width="66" height="48" rx="9" fill={fill} />)}
    </>
  )
}

function CodeArt() {
  return (
    <>
      <rect width="320" height="210" fill="#171b2e" />
      <rect width="320" height="26" fill="#222843" />
      {['#ff6b6b', '#ffc94d', '#35c7a0'].map((fill, i) => <circle key={fill} cx={16 + i * 14} cy="13" r="4" fill={fill} />)}
      {CODE.map((line, i) => (
        <text key={i} x="16" y={52 + i * 23} className="stack-code" xmlSpace="preserve">
          {line.map(([kind, text], k) => <tspan key={k} className={`is-${kind}`}>{text}</tspan>)}
        </text>
      ))}
    </>
  )
}

function AiArt() {
  const inputs = [40, 84, 128, 172]
  const middle = [58, 105, 152]
  return (
    <>
      <rect width="320" height="210" fill="#6a3df0" />
      <g stroke="#c9b8ff" strokeWidth="1.6" opacity=".65">
        {inputs.map((y) => middle.map((m) => <path key={`${y}-${m}`} d={`M52 ${y}L160 ${m}`} />))}
        {middle.map((m) => <path key={m} d={`M160 ${m}L262 105`} />)}
      </g>
      {inputs.map((y) => <circle key={y} cx="52" cy={y} r="10" fill="#a98bff" />)}
      {middle.map((y) => <circle key={y} cx="160" cy={y} r="14" fill="#fff" />)}
      <circle cx="262" cy="105" r="32" fill="#fff" opacity=".22" />
      <circle cx="262" cy="105" r="22" fill="#ffc94d" />
      <path d="M262 93l3.4 8.6L274 105l-8.6 3.4L262 117l-3.4-8.6L250 105l8.6-3.4z" fill="#3b1fa0" />
    </>
  )
}

function CloudArt() {
  return (
    <>
      <rect width="320" height="210" fill="#0d9f7e" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(20 ${22 + i * 58})`}>
          <rect width="166" height="46" rx="9" fill="#087a60" />
          <circle cx="20" cy="23" r="5" fill="#b8ffd9" className="stack-led" style={{ animationDelay: `${i * 0.4}s` }} />
          <circle cx="36" cy="23" r="5" fill="#ffc94d" />
          {[60, 78, 96, 114, 132].map((x) => <rect key={x} x={x} y="13" width="9" height="20" rx="3" fill="#0d9f7e" />)}
        </g>
      ))}
      <g fill="#d7fff0">
        <path d="M208 60c0-22 92-22 92 0v90c0 22-92 22-92 0z" />
        <ellipse cx="254" cy="60" rx="46" ry="16" fill="#fff" />
        <path d="M208 90c0 22 92 22 92 0M208 120c0 22 92 22 92 0" fill="none" stroke="#0d9f7e" strokeWidth="5" />
      </g>
    </>
  )
}

// Bottom to top, using the same technology groups the services pages list
const LAYERS = [
  { id: 'cloud', name: 'Data and cloud', tech: 'PostgreSQL, AWS, Vercel', Art: CloudArt },
  { id: 'ai', name: 'AI', tech: 'LLM agents, RAG, PyTorch', Art: AiArt },
  { id: 'code', name: 'Backend and APIs', tech: 'Node.js, Python, GraphQL', Art: CodeArt },
  { id: 'interface', name: 'Interface', tech: 'React, Next.js, TypeScript', Art: InterfaceArt },
]
const TOP = LAYERS.length - 1

export default function ProductStack() {
  const root = useRef(null)
  const tilt = useRef(null)
  const timer = useRef(null)
  const [active, setActive] = useState(TOP)
  const [held, setHeld] = useState(false)
  const [running, setRunning] = useState(false)

  // Lift the layers apart the first time the stack is seen
  useEffect(() => {
    const el = root.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.set(el, { '--gap': 2.2 })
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
      ctx.add(() => { gsap.to(el, { '--gap': 10.5, duration: 1.8, delay: 0.25, ease: 'expo.out' }) })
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
    <div className={`product-stack${running ? ' is-running' : ''}`} ref={root} onPointerMove={lean} onPointerLeave={settle}>
      <div className="product-stack__scene" aria-hidden="true">
        <div className="product-stack__plane">
          {LAYERS.map(({ id, Art }, i) => (
            <div key={id} className={`product-stack__layer is-${id}${active === i ? ' is-active' : ''}${i > active ? ' is-above' : ''}`} style={{ '--i': i }}>
              <i /><i /><i />
              <svg viewBox="0 0 320 210" focusable="false"><Art /></svg>
            </div>
          ))}
        </div>
      </div>

      <ul className="product-stack__list">
        {LAYERS.map((layer, i) => (
          <li key={layer.id}>
            <button type="button" className={`is-${layer.id}`} aria-pressed={active === i}
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') pick(i) }}
              onFocus={() => pick(i)} onBlur={() => setHeld(false)} onClick={() => pick(i)}>
              <strong>{layer.name}</strong>
              <span>{layer.tech}</span>
            </button>
          </li>
        )).reverse()}
      </ul>
    </div>
  )
}
