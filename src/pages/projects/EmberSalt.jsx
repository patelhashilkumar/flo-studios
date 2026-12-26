import { useEffect, useRef, useState } from 'react'
import { observeVisibility } from '../../utils/observeVisibility'
import { prefersReducedMotion } from '../../utils/prefersReducedMotion'
import { Closing, Facts, Features, Palette, Principles, Shot, Statement } from './kit.jsx'
import { ease, fitCanvas, span, useScrub } from './scroll.js'
import './EmberSalt.css'

const FIRE = '/work/ember-salt/ember-fire.webp'

// From the restaurant's own menu
const DISHES = [
  { name: 'Charred octopus', with: 'Smoked paprika, fingerling potatoes, citrus oil', price: '32', src: '/work/ember-salt/plate-octopus.webp', h: 996 },
  { name: 'Dry-aged ribeye', with: 'Ember roasted, fleur de sel, bone marrow butter', price: '78', src: '/work/ember-salt/plate-ribeye.webp', h: 933 },
  { name: 'Wood-fired carrots', with: 'Tahini, fermented honey, dukkah', price: '16', src: '/work/ember-salt/plate-carrots.webp', h: 998 },
  { name: 'Olive oil cake', with: 'Burnt orange, crème fraîche, candied citrus', price: '14', src: '/work/ember-salt/plate-cake.webp', h: 933 },
]

/** Sparks lifting off the coals. Stops whenever it is out of sight. */
function Sparks() {
  const canvas = useRef(null)
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    let raf = 0
    let last = 0
    const spawn = (fresh) => ({ x: 0.22 + Math.random() * 0.56, y: fresh ? 0.72 + Math.random() * 0.2 : Math.random(), v: 0.05 + Math.random() * 0.13, sway: Math.random() * 7, size: 0.8 + Math.random() * 2.1, life: 0.45 + Math.random() * 0.55 })
    const sparks = Array.from({ length: 70 }, () => spawn(false))
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const { ctx, width, height } = fitCanvas(canvas.current)
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of sparks) {
        s.y -= s.v * dt
        if (s.y < 0.86 - s.life) Object.assign(s, spawn(true))
        const age = Math.max(0, Math.min(1, (s.y - 0.86 + s.life) / s.life))
        const x = (s.x + Math.sin(now / 900 + s.sway) * 0.012) * width
        ctx.fillStyle = `rgba(255, ${Math.round(110 + age * 110)}, ${Math.round(40 + age * 60)}, ${age * 0.9})`
        ctx.beginPath()
        ctx.ellipse(x, s.y * height, s.size * 0.7, s.size * 1.5, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }
    const stop = observeVisibility(canvas.current, (visible) => {
      cancelAnimationFrame(raf)
      if (visible) { last = performance.now(); raf = requestAnimationFrame(frame) }
    })
    return () => { stop(); cancelAnimationFrame(raf) }
  }, [])
  return <canvas ref={canvas} className="ember-sparks" aria-hidden="true" />
}

const ELEMENTS = [['Wood', 'the heat'], ['Smoke', 'the flavour'], ['Salt', 'the finish']]

/** The oven door: a narrow slot of fire that opens as you scroll, one element at a time. */
function Hearth() {
  const door = useRef(null)
  const image = useRef(null)
  const words = useRef(null)
  const section = useScrub((p) => {
    const open = ease(span(p, 0.02, 0.8))
    const { clientWidth: w } = door.current
    const x = (1 - open) * (w < 700 ? 37 : 44)
    const y = (1 - open) * 14
    door.current.style.clipPath = `inset(${y}% ${x}% round ${(1 - open) * 300}px ${(1 - open) * 300}px 0 0)`
    image.current.style.transform = `scale(${1.35 - open * 0.35})`
    ;[...words.current.children].forEach((el, i) => {
      const from = 0.06 + i * 0.29
      const t = Math.min(span(p, from, from + 0.1), i === 2 ? 1 : 1 - span(p, from + 0.2, from + 0.28))
      el.style.opacity = t
      el.style.transform = `translateY(${(1 - t) * (p < from + 0.12 ? 30 : -30)}px)`
    })
  })
  return (
    <section className="px-scene ember-hearth" ref={section} data-tone="" aria-label="Wood, smoke and salt">
      <div className="px-scene__pin">
        <div className="ember-hearth__door" ref={door}><img ref={image} src={FIRE} alt="Open flame over glowing charcoal" width="1920" height="1080" loading="lazy" decoding="async" /></div>
        <div className="ember-hearth__words" ref={words}>{ELEMENTS.map(([a, b]) => <p key={a}>{a}<em>{b}</em></p>)}</div>
      </div>
    </section>
  )
}

/** The menu card. Pointing at a dish, or tabbing to it, brings it to the table. */
function Menu() {
  const [plate, setPlate] = useState(0)
  return (
    <section className="ember-menu" data-tone="linen" aria-labelledby="ember-menu">
      <div className="container">
        <div className="ember-menu__card px-in">
          <h2 id="ember-menu">From the fire</h2>
          <ul>
            {DISHES.map((d, i) => (
              <li key={d.name}>
                <button type="button" aria-pressed={plate === i} onClick={() => setPlate(i)} onMouseEnter={() => setPlate(i)} onFocus={() => setPlate(i)}>
                  <b>{d.name}</b><span>{d.price}</span><em>{d.with}</em>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="ember-menu__table px-in">
          {DISHES.map((d, i) => <img key={d.name} src={d.src} alt={plate === i ? d.name : ''} aria-hidden={plate !== i} className={plate === i ? 'is-served' : undefined} width="1000" height={d.h} loading="lazy" decoding="async" />)}
        </div>
      </div>
    </section>
  )
}

export default function EmberSalt({ project }) {
  return (
    <>
      <section className="ember-intro" data-tone="">
        <img src={FIRE} alt="" width="1920" height="1080" fetchPriority="high" />
        <Sparks />
        <p className="ember-intro__name" aria-hidden="true"><span>Ember</span><i>&amp;</i><span>Salt</span></p>
        <p className="ember-intro__lead">{project.leadQuote}</p>
      </section>
      <div className="ember-facts"><Facts project={project} /></div>
      <Hearth />
      <Statement title={project.challenge.statement} body={project.challenge.body} tone="linen" />
      <Menu />
      <section className="ember-room" data-tone="linen">
        <Shot className="px-bleed" src="/work/ember-salt/dining-room.webp" alt="The dining room: candlelit wooden tables, brick walls and an open kitchen fire" w={1385} h={828} />
        <p className="container px-lead px-in">The site is paced like the room. Warm light, open fire, and nothing that hurries you.</p>
      </section>
      <section data-tone=""><Palette colors={project.palette} /></section>
      <section data-tone=""><Features system={project.system} /></section>
      <section data-tone="linen" aria-label="Principles"><Principles items={project.principles} /></section>
      <Closing project={project} tone="linen" />
    </>
  )
}
