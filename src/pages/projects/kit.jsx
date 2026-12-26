import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import VideoSources from '../../components/VideoSources'
import { CASE_STUDIES } from '../../data/caseStudiesData'
import { observeVideoPlayback } from '../../utils/observeVisibility'

/** An image that keeps its place while loading. Lazy unless it is the first thing on the page. */
export function Shot({ src, alt, w, h, caption, className = '', eager = false }) {
  return (
    <figure className={`px-shot px-in ${className}`}>
      <img src={src} alt={alt} width={w} height={h} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

/** The reel itself: downloads only when it scrolls into view, silent until the reader asks for sound. */
export function Film({ media }) {
  const ref = useRef(null)
  const [muted, setMuted] = useState(true)
  useEffect(() => observeVideoPlayback(ref.current, 0.08), [])
  return (
    <div className="px-film">
      <video ref={ref} loop muted={muted} playsInline poster={media.poster} preload="none" aria-label={media.alt}>
        <VideoSources webm={media.webm} mp4={media.mp4} />
        <track kind="captions" />
      </video>
      <button type="button" className="px-film__sound" onClick={() => setMuted((m) => !m)}>{muted ? 'Sound on' : 'Sound off'}</button>
    </div>
  )
}

/** Who, what, when, and the way in to the live project. */
export function Facts({ project }) {
  return (
    <div className="px-facts container">
      <p className="px-lead px-in">{project.leadText}</p>
      <dl className="px-in">
        <div><dt>Client</dt><dd>{project.client}</dd></div>
        <div><dt>Year</dt><dd>{project.year}</dd></div>
        <div><dt>Timeline</dt><dd>{project.timeline}</dd></div>
        <div><dt>Our part</dt><dd>{project.roleSummary}</dd></div>
      </dl>
      <a className="px-btn px-in" href={project.liveUrl} target="_blank" rel="noopener noreferrer">{project.liveLabel}</a>
    </div>
  )
}

export function Statement({ title, body, tone }) {
  return (
    <section className="px-statement" data-tone={tone}>
      <div className="container">
        <h2 className="px-big px-in">{title}</h2>
        {body && <p className="px-text px-in">{body}</p>}
      </div>
    </section>
  )
}

const isLight = (hex) => {
  // Relative luminance: above this point black text is easier to read than white
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)
  return r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.18
}

/** The colours. Every project shapes these swatches differently in its own stylesheet. */
export function Palette({ colors, title = 'Colour' }) {
  return (
    <div className="px-colors container">
      <h2 className="px-sub px-in">{title}</h2>
      <ul className="px-palette px-in">
        {colors.map((c, i) => (
          <li key={c.hex} style={{ '--sw': c.hex, '--on': isLight(c.hex) ? '#111111' : '#ffffff', '--i': i }}>
            <b>{c.name}</b>
            <span>{c.hex}</span>
            <em>{c.role}</em>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Features({ system }) {
  return (
    <div className="px-features container">
      <h2 className="px-big px-in">{system.statement}</h2>
      <p className="px-text px-in">{system.description}</p>
      <ul>
        {system.features.map((f, i) => (
          <li key={f.title} className="px-in" style={{ '--i': i }}><h3>{f.title}</h3><p>{f.desc}</p></li>
        ))}
      </ul>
    </div>
  )
}

export function Principles({ items }) {
  return (
    <ul className="px-lines container" aria-label="Principles">
      {items.map((line, i) => <li key={line} className="px-in" style={{ '--i': i }}>{line}</li>)}
    </ul>
  )
}

/** Closing words, what we delivered, and the next project. */
export function Closing({ project, tone }) {
  const next = CASE_STUDIES[project.nextSlug]
  return (
    <section className="px-closing" data-tone={tone}>
      <div className="container">
        <blockquote className="px-quote px-in">{project.quote}</blockquote>
        <div className="px-role">
          <h2 className="px-sub px-in">Our role</h2>
          <div>
            {project.deliverables.map((d) => (
              <div key={d.group} className="px-role__row px-in">
                <h3>{d.group}</h3>
                <ul>{d.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <nav className="px-next px-in" aria-label="More work">
          <Link to={`/work/${project.nextSlug}`} className="px-next__link"><span>Next project</span>{next?.title ?? 'ABSTRUCT Infrastructure'}</Link>
          <div><Link to="/contact" className="px-btn">Contact us</Link><Link to="/work" className="px-all">All work</Link></div>
        </nav>
      </div>
    </section>
  )
}
