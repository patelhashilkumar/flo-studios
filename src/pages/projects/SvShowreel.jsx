import { useRef } from 'react'
import { Closing, Facts, Features, Film, Palette, Principles, Shot } from './kit.jsx'
import { useScrub } from './scroll.js'
import './SvShowreel.css'

const LENGTH = 30.7

// Stills cut from the reel, at the second they appear
const CUTS = [
  { n: 1, at: 0.9, name: 'Opening', alt: 'A dark calendar lying in perspective under a glowing blue arc' },
  { n: 2, at: 2.6, name: 'Interface', alt: 'A phone screen with a yellow card and an indigo payment request' },
  { n: 3, at: 8.2, name: 'Character', alt: 'A simple smiling figure on a glass tile between two glowing spheres' },
  { n: 4, at: 10.2, name: 'Product', alt: 'Two product cards turning in space with sparks of light around them' },
  { n: 5, at: 19.2, name: 'Headline', alt: 'A news page with its headline struck through by a red marker' },
  { n: 6, at: 25.6, name: 'Device', alt: 'A tablet turning on a white background' },
  { n: 7, at: 28.3, name: 'Finish', alt: 'Three stacked colour bands with company names and large billion-dollar figures' },
].map((c) => ({ ...c, src: `/work/sv-showreel/still-${c.n}.webp` }))

const code = (t) => `00:${String(Math.floor(t)).padStart(2, '0')}:${String(Math.floor((t % 1) * 25)).padStart(2, '0')}`

/** The cutting room: the strip runs under a fixed playhead and the monitor shows the frame it is on. */
function Timeline() {
  const monitor = useRef(null)
  const strip = useRef(null)
  const time = useRef(null)
  const name = useRef(null)
  const section = useScrub((p) => {
    const at = p * LENGTH
    const now = Math.max(0, CUTS.findLastIndex((c) => at >= c.at))
    ;[...monitor.current.children].forEach((img, i) => { img.style.opacity = i === now ? 1 : 0 })
    strip.current.style.transform = `translateX(${-p * strip.current.offsetWidth}px)`
    ;[...strip.current.children].forEach((el, i) => el.classList.toggle('is-now', i === now))
    time.current.textContent = code(at)
    name.current.textContent = CUTS[now].name
  })
  return (
    <section className="px-scene sv-cut" ref={section} data-tone="" aria-label="The reel on the timeline">
      <div className="px-scene__pin">
        <div className="sv-cut__monitor" ref={monitor}>{CUTS.map((c) => <img key={c.n} src={c.src} alt={c.alt} width="1280" height="720" loading="lazy" decoding="async" />)}</div>
        <p className="sv-cut__read" aria-hidden="true"><span ref={time}>{code(0)}</span><b ref={name}>{CUTS[0].name}</b></p>
        <div className="sv-cut__lane" aria-hidden="true">
          <div ref={strip}>
            {CUTS.map((c, i) => {
              const from = i ? c.at : 0
              const to = CUTS[i + 1]?.at ?? LENGTH
              return <i key={c.n} style={{ left: `${(from / LENGTH) * 100}%`, width: `${((to - from) / LENGTH) * 100}%`, backgroundImage: `url(${c.src})` }} />
            })}
          </div>
          <em />
        </div>
      </div>
    </section>
  )
}

export default function SvShowreel({ project }) {
  return (
    <>
      <section className="sv-intro" data-tone="">
        <span className="sv-arc" aria-hidden="true" />
        <p className="sv-intro__name" aria-hidden="true">SV<span>Showreel</span></p>
      </section>
      <section className="sv-film" data-tone=""><Film media={project.heroMedia} /></section>
      <Facts project={project} />
      <Timeline />
      <section className="sv-paper" data-tone="paper">
        <div className="container">
          <h2 className="px-in"><mark>{project.challenge.statement}</mark></h2>
          <p className="px-text px-in">{project.challenge.body}</p>
        </div>
      </section>
      <section className="sv-frames" data-tone="paper">
        {[CUTS[0], CUTS[3], CUTS[2]].map((c) => <Shot key={c.n} src={c.src} alt={c.alt} w={1280} h={720} />)}
      </section>
      <section data-tone=""><Features system={project.system} /></section>
      <section data-tone=""><Palette colors={project.palette} /></section>
      <section data-tone="" aria-label="Principles"><Principles items={project.principles} /></section>
      <Closing project={project} tone="yellow" />
    </>
  )
}
