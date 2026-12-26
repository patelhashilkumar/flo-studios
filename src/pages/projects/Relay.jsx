import { useRef } from 'react'
import { Closing, Facts, Palette, Principles, Shot } from './kit.jsx'
import { ease, span, useScrub } from './scroll.js'
import './Relay.css'

// The conversation from Relay's own demo channel
const CHAT = [
  { who: 'Maya Chen', at: '9:02 AM', text: 'Who is sending the Q3 deck to the client?' },
  { who: 'Ken Ito', at: '9:04 AM', text: 'I am. Before Friday.' },
  { who: 'Ken Ito', at: '9:05 AM', text: '/remind me send the Q3 deck in 2h', code: true },
  { who: 'Relay Bot', text: 'Got it. I will remind you to send the Q3 deck in 2h.', bot: true },
  { who: 'Relay Bot', text: 'Summary of #product-team: Ken sends the Q3 deck before Friday. Reminder set.', bot: true },
]
const initials = (name) => name.split(' ').map((w) => w[0]).join('')

function Mark() {
  return <svg viewBox="0 0 40 30" className="relay-mark" aria-hidden="true"><path d="M17 3h14a7 7 0 0 1 0 14h-4a7 7 0 0 0-7 5 7 7 0 0 1-6 5H9a7 7 0 0 1 0-14h1a7 7 0 0 0 6-5z" /></svg>
}

/** Messages arrive as you scroll, and the meeting they replace is crossed out and falls off the wall. */
function Morning() {
  const list = useRef(null)
  const note = useRef(null)
  const strike = useRef(null)
  const section = useScrub((p) => {
    ;[...list.current.children].forEach((li, i) => {
      const t = ease(span(p, 0.05 + i * 0.13, 0.13 + i * 0.13))
      li.style.opacity = t
      li.style.transform = `translateY(${(1 - t) * 26}px) scale(${0.96 + t * 0.04})`
    })
    strike.current.style.transform = `scaleX(${ease(span(p, 0.56, 0.68))})`
    const swing = ease(span(p, 0.7, 0.78))
    const fall = span(p, 0.78, 0.98) ** 2
    note.current.style.transform = `translate(${fall * -40}px, ${fall * 130}vh) rotate(${-5 + swing * 26 + fall * 50}deg)`
  })
  return (
    <section className="px-scene relay-morning" ref={section} data-tone="" aria-label="A morning in Relay">
      <div className="px-scene__pin">
        <div className="relay-note relay-note--pink relay-morning__note" ref={note}>
          <span className="relay-pin" aria-hidden="true" />
          <small>Mon 10:00</small>
          <p><span>Status meeting<i ref={strike} /></span></p>
          <small>Everyone. One hour.</small>
        </div>
        <div className="relay-window">
          <header><Mark /><b>Relay HQ</b><span># product-team</span></header>
          <ul ref={list}>
            {CHAT.map((m) => (
              <li key={m.text} className={m.bot ? 'is-bot' : undefined}>
                <i aria-hidden="true">{initials(m.who)}</i>
                <div><b>{m.who}</b>{m.at && <time>{m.at}</time>}<p>{m.code ? <code>{m.text}</code> : m.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const TINTS = ['yellow', 'blue', 'lilac', 'green']

export default function Relay({ project }) {
  return (
    <>
      <section className="relay-intro" data-tone="">
        <span className="relay-tape relay-tape--sheet" aria-hidden="true" />
        <div className="relay-note relay-note--pink" style={{ '--tilt': '-6deg' }}><small>Before</small><p>Chat here, docs there, tasks somewhere else</p></div>
        <div className="relay-intro__title" aria-hidden="true"><Mark /><p>Relay</p><p className="relay-intro__line"><span>Work where you talk.</span></p></div>
        <div className="relay-note relay-note--green" style={{ '--tilt': '5deg' }}><span className="relay-pin" aria-hidden="true" /><small>After</small><p>One place, and a bot that follows up</p></div>
        <svg className="relay-doodle" viewBox="0 0 420 180" aria-hidden="true"><path d="M8 24C120 6 190 60 150 110S70 130 96 92 260 60 300 150" pathLength="1" /><path d="M286 134l15 18 9-22" pathLength="1" /></svg>
      </section>
      <div className="container relay-home"><Shot src="/work/relay/relay-home.webp" alt="Relay home page on graph paper: sticky notes, handwriting, a small robot and a live channel" w={1389} h={821} /></div>
      <Facts project={project} />
      <Morning />
      <section className="relay-challenge" data-tone="">
        <div className="container">
          <h2 className="px-big px-in"><span className="relay-hl">{project.challenge.statement}</span></h2>
          <p className="px-text px-in">{project.challenge.body}</p>
        </div>
      </section>
      <section className="relay-wall" data-tone="">
        <div className="container">
          <h2 className="px-big px-in">{project.system.statement}</h2>
          <ul>
            {project.system.features.map((f, i) => (
              <li key={f.title} className="px-in" style={{ '--i': i }}>
                <div className={`relay-note relay-note--${TINTS[i % 4]}`} style={{ '--tilt': `${[-2.5, 1.5, -1, 2.5][i % 4]}deg` }}>
                  {i % 2 ? <span className="relay-pin" aria-hidden="true" /> : <span className="relay-tape" aria-hidden="true" />}
                  <h3>{f.title}</h3><p>{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="relay-day container" data-tone="">
        <h2 className="px-big px-in">One ordinary Monday</h2>
        <Shot src="/work/relay/day-tasks.webp" alt="9:30 AM, every task has an owner: a board with To do, In progress and Done" w={1033} h={352} />
        <Shot src="/work/relay/day-remind.webp" alt="11:00 AM, follow-ups do not slip: a reminder set and then delivered by Relay Bot" w={1033} h={428} />
        <Shot src="/work/relay/day-decide.webp" alt="2:00 PM, decisions stay on the page: a launch plan with owners and status" w={1033} h={357} />
      </section>
      <section data-tone=""><Palette colors={project.palette} title="Colour, straight off the pad" /></section>
      <section data-tone="ink" aria-label="Principles"><Principles items={project.principles} /></section>
      <Closing project={project} tone="" />
    </>
  )
}
