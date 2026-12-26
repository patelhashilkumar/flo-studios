import { useRef } from 'react'
import { Closing, Facts, Features, Film, Palette, Principles, Shot, Statement } from './kit.jsx'
import { ease, span, useScrub } from './scroll.js'
import './BlitzitMotion.css'

// The task list from the reel, in minutes and seconds
const TASKS = [['Brainstorm ideas', 150], ['Plan sequence', 240], ['Decide workflow', 205], ['Prepare team', 165], ['Distribute task', 75]]
const TOTAL = TASKS.reduce((sum, [, s]) => sum + s, 0)
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function Tick() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19.5 7" pathLength="1" /></svg>
}

/** Every task fills, ticks and drops out of the count. Then the button takes over the screen. */
function Blitz() {
  const list = useRef(null)
  const time = useRef(null)
  const flood = useRef(null)
  const button = useRef(null)
  const done = useRef(null)
  const section = useScrub((p) => {
    const work = span(p, 0.04, 0.68) * TOTAL
    let before = 0
    TASKS.forEach(([, seconds], i) => {
      const t = Math.min(1, Math.max(0, (work - before) / seconds))
      before += seconds
      const li = list.current.children[i]
      li.style.setProperty('--t', t)
      li.classList.toggle('is-done', t >= 1)
      li.classList.toggle('is-now', t > 0 && t < 1)
    })
    time.current.textContent = clock(TOTAL - work)
    const pin = flood.current.parentElement.getBoundingClientRect()
    const b = button.current.getBoundingClientRect()
    const open = ease(span(p, 0.72, 0.9))
    const edge = (v) => Math.max(0, v * (1 - open))
    flood.current.style.clipPath = `inset(${edge(b.top - pin.top)}px ${edge(pin.right - b.right)}px ${edge(pin.bottom - b.bottom)}px ${edge(b.left - pin.left)}px round ${(1 - open) * 60}px)`
    button.current.style.opacity = 1 - span(p, 0.72, 0.77)
    done.current.style.opacity = span(p, 0.85, 0.93)
    done.current.style.transform = `scale(${0.8 + ease(span(p, 0.84, 0.97)) * 0.2})`
  })
  return (
    <section className="px-scene blitz-run" ref={section} data-tone="" aria-label="A list being blitzed">
      <div className="px-scene__pin">
        <div className="blitz-run__app">
          <p className="blitz-run__time" ref={time}>{clock(TOTAL)}</p>
          <ol ref={list}>{TASKS.map(([name, s]) => <li key={name}><i><Tick /></i><b>{name}</b><span>{clock(s)}</span></li>)}</ol>
        </div>
        <div className="blitz-run__flood" ref={flood} aria-hidden="true"><p ref={done}>Done.</p></div>
        <p className="blitz-run__button" ref={button} aria-hidden="true">Blitz now</p>
      </div>
    </section>
  )
}

export default function BlitzitMotion({ project }) {
  return (
    <>
      <section className="blitz-intro" data-tone="">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-40 230L230 450L-40 670M1640 560L1250 930M1330 -30l130 130 200-120" /></svg>
        <p className="blitz-intro__word" aria-hidden="true">{[...'Blitzit'].map((letter, i) => <span key={i} style={{ '--i': i }}>{letter}</span>)}<i><Tick /></i></p>
        <p className="blitz-intro__lead">{project.leadQuote}</p>
      </section>
      <section className="blitz-film" data-tone=""><div className="container"><Film media={project.heroMedia} /></div></section>
      <Facts project={project} />
      <Blitz />
      <Statement title={project.challenge.statement} body={project.challenge.body} tone="" />
      <section className="blitz-stills" data-tone="">
        <Shot src="/work/blitzit-motion/still-6.webp" alt="Blitzit's focus panel in space, with quick access dial, lists and a time chart floating around it" w={1280} h={720} caption="One focused task, with its tools in orbit around it." />
        <Shot src="/work/blitzit-motion/still-2.webp" alt="The Blitzit task list tilting back in perspective: six pending tasks" w={1280} h={720} caption="The list leans back as it scrolls, so you always know which way is up." />
        <Shot src="/work/blitzit-motion/still-4.webp" alt="The Blitz now button glowing pink, yellow and mint on a black panel" w={1280} h={720} caption="The only bright thing on screen is the thing to press." />
      </section>
      <section data-tone=""><Features system={project.system} /></section>
      <section data-tone=""><Palette colors={project.palette} /></section>
      <section data-tone="" aria-label="Principles"><Principles items={project.principles} /></section>
      <Closing project={project} tone="" />
    </>
  )
}
