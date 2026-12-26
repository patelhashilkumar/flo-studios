import { useEffect, useMemo, useRef } from 'react'
import { prefersReducedMotion } from '../../utils/prefersReducedMotion'
import { Closing, Facts, Features, Palette, Principles, Shot, Statement } from './kit.jsx'
import { contour, terrain } from './contours.js'
import { ease, seeded, span, useScrub } from './scroll.js'
import './C4Future.css'

const LEVELS = [-0.6, -0.35, -0.1, 0.15, 0.4, 0.65, 0.9, 1.2]

// Read from the live product's own model panel
const MODEL = [['14,000+', 'training rows'], ['91.2%', 'held-out coverage of the 90% interval'], ['35', 'materials modelled'], ['4', 'freight modes']]

function Contours({ cols, rows, size, seed, hot = 1.2 }) {
  const lines = useMemo(() => {
    const field = terrain(cols, rows, seed)
    return LEVELS.map((level) => [level, contour(field, level, size)])
  }, [cols, rows, size, seed])
  return (
    <svg viewBox={`0 0 ${(cols - 1) * size} ${(rows - 1) * size}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {lines.map(([level, d]) => <path key={level} d={d} className={level >= hot ? 'is-hot' : undefined} />)}
    </svg>
  )
}

/** The product's own opening line. The pill between the words opens until it is the whole landscape. */
function HiddenNumber() {
  const plate = useRef(null)
  const left = useRef(null)
  const right = useRef(null)
  const facts = useRef(null)
  const section = useScrub((p) => {
    const open = ease(span(p, 0.04, 0.62))
    const { clientWidth: w, clientHeight: h } = plate.current
    const small = w < 700
    const pw = small ? w * 0.34 : w * 0.16
    const ph = small ? 26 : Math.max(26, w * 0.021)
    const x = ((w - pw) / 2) * (1 - open)
    const y = ((h - ph) / 2) * (1 - open)
    plate.current.style.clipPath = `inset(${y}px ${x}px round ${Math.max(0, (1 - open) * Math.max(ph, h * open * 0.6))}px)`
    const away = small ? `0, ${-open * 60}vh` : `${-open * 46}vw, 0`
    const back = small ? `0, ${open * 60}vh` : `${open * 46}vw, 0`
    left.current.style.transform = `translate(${away})`
    right.current.style.transform = `translate(${back})`
    left.current.style.opacity = right.current.style.opacity = 1 - span(p, 0.2, 0.5)
    ;[...facts.current.children].forEach((li, i) => {
      const t = ease(span(p, 0.62 + i * 0.05, 0.76 + i * 0.05))
      li.style.opacity = t
      li.style.transform = `translateY(${(1 - t) * 40}px)`
    })
  })
  return (
    <section className="px-scene c4-hidden" ref={section} data-tone="" aria-label="The hidden number">
      <div className="px-scene__pin">
        <p className="c4-hidden__words" aria-hidden="true"><span ref={left}>The hidden</span><i /><em ref={right}>number</em></p>
        <div className="c4-hidden__plate" ref={plate}>
          <Contours cols={96} rows={56} size={16} seed={7} />
          <ul ref={facts}>{MODEL.map(([n, what]) => <li key={what}><b>{n}</b>{what}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}

/** Words darken one by one as they are read, like the product's own introduction. */
function ReadAlong({ text }) {
  const ref = useRef(null)
  useEffect(() => {
    const words = [...ref.current.children]
    if (prefersReducedMotion()) {
      words.forEach((w) => { w.style.opacity = 1 })
      return undefined
    }
    const update = () => {
      const box = ref.current.getBoundingClientRect()
      const read = ((window.innerHeight * 0.82 - box.top) / (box.height + window.innerHeight * 0.3)) * words.length
      words.forEach((w, i) => { w.style.opacity = Math.min(1, Math.max(0.2, (read - i) / 5)) })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return <p className="c4-read container" ref={ref}>{text.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
}

function Bars() {
  const bars = useMemo(() => {
    const random = seeded(3)
    return Array.from({ length: 26 }, (_, i) => Math.max(30, 300 * Math.exp(-(((i - 15) / 9.5) ** 2)) + random() * 26))
  }, [])
  return <svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{bars.map((h, i) => <rect key={i} x={i * 15 + 2} y={420 - h} width="9" height={h} className={i === 19 ? 'is-hot' : undefined} />)}</svg>
}

function Dots() {
  const dots = useMemo(() => Array.from({ length: 26 * 28 }, (_, i) => {
    const [x, y] = [i % 26, Math.floor(i / 26)]
    const far = Math.hypot(x - 14, y - 12)
    return { x: x * 15 + 8, y: y * 15 + 8, r: Math.max(0.7, 6.4 - far * 0.46), hot: far < 3.3 }
  }), [])
  return <svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{dots.map((d) => <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={d.r} className={d.hot ? 'is-hot' : undefined} />)}</svg>
}

const ENGINES = [
  { name: 'Predict', text: 'Material, weight, origin, freight and end of life go in. A calibrated figure comes out.', art: <Contours cols={40} rows={43} size={10} seed={19} hot={0.9} /> },
  { name: 'Explain', text: 'Every estimate is split into the choices that pushed it up and the ones that pulled it down.', art: <Bars /> },
  { name: 'Advise', text: 'An advisor answers from life-cycle sources and shows where each claim came from.', art: <Dots /> },
]

export default function C4Future({ project }) {
  return (
    <>
      <HiddenNumber />
      <Facts project={project} />
      <section className="c4-why" data-tone="" aria-label="The challenge">
        <h2 className="sr-only">{project.challenge.statement}</h2>
        <ReadAlong text={project.challenge.body} />
      </section>
      <section className="c4-engines" data-tone="">
        <div className="container">
          <h2 className="px-big px-in">Three engines behind one estimate</h2>
          <ul>{ENGINES.map((e, i) => <li key={e.name} className="px-in" style={{ '--i': i }}><div>{e.art}</div><h3>{e.name}</h3><p>{e.text}</p></li>)}</ul>
        </div>
      </section>
      <Statement title={project.leadQuote} body={project.leadText.split('. ').slice(-1)[0]} tone="forest" />
      <section className="c4-screens" data-tone="forest">
        <div className="container">
          <Shot src="/work/c4future/model-plate.webp" alt="C4Future model panel: training rows, interval coverage, materials and freight modes over a contour map" w={1372} h={500} caption="The model states its own coverage before it shows an estimate." />
          <Shot src="/work/c4future/tools.webp" alt="C4Future tools section, headed Three engines, six tools" w={1230} h={600} caption="Each tool has its own generated plate instead of an icon." />
        </div>
      </section>
      <section data-tone=""><Palette colors={project.palette} /></section>
      <section data-tone=""><Features system={project.system} /></section>
      <section data-tone="" aria-label="Principles"><Principles items={project.principles} /></section>
      <Closing project={project} tone="" />
    </>
  )
}
