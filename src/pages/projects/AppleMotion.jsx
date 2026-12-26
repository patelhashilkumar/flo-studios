import { useEffect, useRef } from 'react'
import { observeVisibility } from '../../utils/observeVisibility'
import { prefersReducedMotion } from '../../utils/prefersReducedMotion'
import { Closing, Facts, Features, Film, Palette, Principles, Shot, Statement } from './kit.jsx'
import { useScrub } from './scroll.js'
import './AppleMotion.css'

const STILLS = [
  [2, 'A purple lock screen on a phone, its controls set in clear glass'],
  [3, 'A map with a blue route behind a glass search field'],
  [4, 'Round glass buttons magnifying the map underneath'],
  [5, 'A glass slider with a green call button, ready to answer'],
  [6, 'The control panel floating as clear glass in the dark'],
].map(([n, alt]) => ({ src: `/work/apple-motion/still-${n}.webp`, alt }))

/** A glass lens over the title. It drifts on its own and follows the pointer when there is one. */
function LensTitle() {
  const box = useRef(null)
  const lens = useRef(null)
  const inner = useRef(null)
  useEffect(() => {
    const el = box.current
    let raf = 0
    let pointer = null
    let x = 0
    let y = 0
    const place = () => {
      const r = lens.current.offsetWidth / 2
      lens.current.style.transform = `translate(${x - r}px, ${y - r}px)`
      inner.current.style.width = `${el.clientWidth}px`
      inner.current.style.height = `${el.clientHeight}px`
      inner.current.style.transform = `translate(${r - x}px, ${r - y}px) scale(1.32)`
      inner.current.style.transformOrigin = `${x}px ${y}px`
    }
    const home = (now) => [el.clientWidth * (0.5 + 0.36 * Math.sin(now / 2600)), el.clientHeight * (0.5 + 0.16 * Math.sin(now / 1700))]
    const frame = (now) => {
      const [tx, ty] = pointer ?? home(now)
      x += (tx - x) * 0.07
      y += (ty - y) * 0.07
      place()
      raf = requestAnimationFrame(frame)
    }
    ;[x, y] = home(1800)
    place()
    if (prefersReducedMotion()) return undefined
    const stop = observeVisibility(el, (visible) => { cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(frame) })
    const move = (e) => { const b = el.getBoundingClientRect(); if (e.pointerType === 'mouse') pointer = [e.clientX - b.left, e.clientY - b.top] }
    const leave = () => { pointer = null }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { stop(); cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [])
  return (
    <section className="glass-intro" data-tone="" ref={box}>
      <p aria-hidden="true">Liquid<br />Glass</p>
      <div className="glass-lens" ref={lens} aria-hidden="true"><div ref={inner}><p>Liquid<br />Glass</p></div></div>
    </section>
  )
}

/** The film's "slide to answer" control, slid by the scroll, moving through the film underneath. */
function SlideThrough() {
  const frames = useRef(null)
  const knob = useRef(null)
  const section = useScrub((p) => {
    const at = p * (STILLS.length - 1)
    ;[...frames.current.children].forEach((img, i) => {
      // Later frames sit on top, so each one only has to fade in
      const t = i === 0 ? 1 : Math.min(1, Math.max(0, (at - i + 0.65) / 0.3))
      img.style.opacity = t
      img.style.transform = `scale(${1.06 - Math.min(1, Math.max(0, at - i + 1)) * 0.06})`
    })
    const track = knob.current.parentElement
    knob.current.style.transform = `translateX(${p * (track.clientWidth - knob.current.offsetWidth - 14)}px)`
    track.style.setProperty('--p', p)
  })
  return (
    <section className="px-scene glass-slide" ref={section} data-tone="slate" aria-label="Moments from the film">
      <div className="px-scene__pin">
        <div className="glass-slide__frames" ref={frames}>{STILLS.map((s) => <img key={s.src} src={s.src} alt={s.alt} width="1280" height="720" loading="lazy" decoding="async" />)}</div>
        <div className="glass-slide__track" aria-hidden="true"><span>Scroll to slide</span><i ref={knob} /></div>
      </div>
    </section>
  )
}

export default function AppleMotion({ project }) {
  return (
    <>
      <LensTitle />
      <section className="container glass-film" data-tone=""><Film media={project.heroMedia} /></section>
      <Facts project={project} />
      <Statement title={project.leadQuote} tone="" />
      <SlideThrough />
      <Statement title={project.challenge.statement} body={project.challenge.body} tone="slate" />
      <section data-tone="slate"><Features system={project.system} /></section>
      <section className="glass-pair" data-tone="">
        <div className="container">
          <Shot src={STILLS[2].src} alt={STILLS[2].alt} w={1280} h={720} caption="Edges bend what is behind them, so every control stays part of the scene." />
          <Shot src={STILLS[4].src} alt={STILLS[4].alt} w={1280} h={720} caption="In the dark the same glass is drawn by its rim light alone." />
        </div>
      </section>
      <section data-tone=""><Palette colors={project.palette} /></section>
      <section data-tone="" aria-label="Principles"><Principles items={project.principles} /></section>
      <Closing project={project} tone="" />
    </>
  )
}
