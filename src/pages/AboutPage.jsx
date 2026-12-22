import { pageFade } from '../utils/pageTransitions'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useRef, useEffect, useState } from 'react'
import SEO from '../components/SEO'
import { PAGE_SEO } from '../data/seo'
import FloLogo from '../components/FloLogo'
import './AboutPage.css'


const LEADERS = [
  {
    name: 'Aman Pal',
    role: 'Co-Founder',
    linkedin: 'https://www.linkedin.com/in/aman-pal-841bb2417/',
    initials: 'AP',
    image: '/images/founders/aman.webp'
  },
  {
    name: 'Mohit Ninama',
    role: 'Co-Founder',
    linkedin: 'https://www.linkedin.com/in/mohit-ninama-b64939402/',
    initials: 'MN',
    image: '/images/founders/mohit.webp'
  }
]

// The two founders, surrounded by the studio's own projects
const CONSTELLATION = [
  { x: 37, y: 47, size: 118, img: LEADERS[0].image, alt: 'Aman Pal, Co-Founder', founder: true },
  { x: 63, y: 53, size: 118, img: LEADERS[1].image, alt: 'Mohit Ninama, Co-Founder', founder: true },
  { x: 20, y: 18, size: 84, img: '/work/c4future/carbon-thumb.webp', alt: 'C4Future' },
  { x: 50, y: 14, size: 66, img: '/work/abstruct/web/abstruct-thumb.webp', alt: 'ABSTRUCT' },
  { x: 81, y: 20, size: 92, img: '/work/peak-club/peak-head.webp', alt: 'Peak Club' },
  { x: 10, y: 48, size: 60, img: '/work/relay/relay-thumb.webp', alt: 'Relay' },
  { x: 91, y: 49, size: 64, img: '/work/ember-salt/ember-fire.webp', alt: 'Ember & Salt' },
  { x: 18, y: 79, size: 92, img: '/work/drone-sim/dashboard.webp', alt: 'Multi-Drone 3D Path Optimizer' },
  { x: 49, y: 85, size: 72, img: '/videos/blitzit-thumb.webp', alt: 'Blitzit 2.0' },
  { x: 81, y: 80, size: 80, img: '/videos/sv-thumb.webp', alt: 'SV Studio Showreel' },
]

const IMAGES = [
  { src: '/work/drone-sim/dashboard.webp', alt: 'Multi-Drone 3D Path Optimizer dashboard' },
  { src: '/work/peak-club/peak-mockup.webp', alt: 'Peak Club brand and app mockups' },
  { src: '/work/abstruct/web/hero.webp', alt: 'ABSTRUCT brand identity' },
  { src: '/work/c4future/carbon-thumb.webp', alt: 'C4Future carbon intelligence platform' },
]

const PILLARS = [
  { glyph: 'orbit', title: 'Taste', text: 'Strategists.' },
  { glyph: 'cube', title: 'Motion', text: '3D artists.' },
  { glyph: 'wave', title: 'Technology', text: 'Creative technologists.' },
]

const HERO_WORDS = 'Built at the intersection of taste, motion, and'.split(' ')
const ARCS = ['M600,56 C600,150 200,110 200,220', 'M600,56 L600,220', 'M600,56 C600,150 1000,110 1000,220']

// Each painter draws one frame of a line graphic. `ink` is the current theme colour as "r,g,b",
// `p` is 0→1 progress since the canvas scrolled into view.
const PAINTERS = {
  // Hero / CTA backdrop: grid of rounded tiles that softly light up, brighter near the cursor
  tiles(x, w, h, t, ink, p, mouse) {
    const cell = 84, r = 14, cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1, ox = (w - cols * cell) / 2
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const px = ox + i * cell, py = j * cell
      const glow = Math.pow(Math.max(0, Math.sin(t * 0.6 + i * 12.9898 + j * 78.233)), 10)
      const dx = px + cell / 2 - mouse.x, dy = py + cell / 2 - mouse.y
      const near = Math.exp(-(dx * dx + dy * dy) / 26000)
      x.beginPath(); x.roundRect(px + 3, py + 3, cell - 6, cell - 6, r)
      x.fillStyle = `rgba(${ink},${0.05 * glow + 0.07 * near})`; x.fill()
      x.strokeStyle = `rgba(${ink},${0.05 + 0.12 * near})`; x.stroke()
    }
  },
  // 350 dots that fill in as the number counts up
  crowd(x, w, h, t, ink, p) {
    const n = 350, cell = Math.floor(Math.sqrt((w * h) / n)), cols = Math.floor(w / cell), on = Math.round(n * p)
    for (let i = 0; i < n; i++) {
      const lit = i < on, tw = lit ? 0.75 + 0.25 * Math.sin(t * 2 + i) : 0.14
      x.fillStyle = `rgba(${ink},${tw})`
      x.beginPath(); x.arc((i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2, cell * 0.2, 0, 7); x.fill()
    }
  },
  // Two studios on a dot field, joined by an arc with a travelling signal
  pins(x, w, h, t, ink, p) {
    x.fillStyle = `rgba(${ink},0.14)`
    for (let i = 6; i < w; i += 12) for (let j = 6; j < h; j += 12) { x.beginPath(); x.arc(i, j, 1, 0, 7); x.fill() }
    const a = [w * 0.2, h * 0.64], b = [w * 0.8, h * 0.4], c = [w * 0.5, h * -0.1]
    const at = (u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]]
    x.strokeStyle = `rgb(${ink})`; x.lineWidth = 1.25; x.beginPath()
    for (let u = 0; u <= p; u += 0.02) { const q = at(u); u ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]) }
    x.stroke()
    x.fillStyle = `rgb(${ink})`
    ;[a, b].forEach((pt, i) => {
      x.beginPath(); x.arc(pt[0], pt[1], 4, 0, 7); x.fill()
      const pulse = (t * 0.5 + i * 0.5) % 1
      x.strokeStyle = `rgba(${ink},${1 - pulse})`; x.beginPath(); x.arc(pt[0], pt[1], 4 + pulse * 18, 0, 7); x.stroke()
    })
    if (p >= 1) { const q = at((t * 0.35) % 1); x.beginPath(); x.arc(q[0], q[1], 3, 0, 7); x.fill() }
    x.font = '600 11px Manrope, sans-serif'
    x.fillText('London', a[0] - 20, a[1] + 24); x.fillText('Remote', b[0] - 20, b[1] + 24)
  },
  orbit(x, w, h, t, ink) {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36
    x.strokeStyle = x.fillStyle = `rgb(${ink})`; x.lineWidth = 1.25
    for (let i = 0; i < 3; i++) { x.globalAlpha = 0.35 + i * 0.3; x.beginPath(); x.ellipse(cx, cy, R, R * (0.28 + i * 0.3), t * 0.4 + i * 1.05, 0, 7); x.stroke() }
    x.globalAlpha = 1
    x.beginPath(); x.arc(cx + Math.cos(t * 1.6) * R, cy + Math.sin(t * 1.6) * R * 0.88, 4, 0, 7); x.fill()
    x.beginPath(); x.arc(cx, cy, 2.5, 0, 7); x.fill()
  },
  cube(x, w, h, t, ink) {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.3, a1 = t * 0.7, a2 = t * 0.45, v = []
    for (let k = 0; k < 8; k++) {
      const X = k & 1 ? 1 : -1, Y = k & 2 ? 1 : -1, Z = k & 4 ? 1 : -1
      const x1 = X * Math.cos(a1) - Z * Math.sin(a1), z1 = X * Math.sin(a1) + Z * Math.cos(a1)
      const y1 = Y * Math.cos(a2) - z1 * Math.sin(a2), z2 = Y * Math.sin(a2) + z1 * Math.cos(a2), f = 3 / (4 + z2)
      v.push([cx + x1 * f * R, cy + y1 * f * R])
    }
    x.strokeStyle = `rgb(${ink})`; x.lineWidth = 1.25
    ;[[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => {
      x.beginPath(); x.moveTo(v[a][0], v[a][1]); x.lineTo(v[b][0], v[b][1]); x.stroke()
    })
  },
  // Sine wave that morphs into a square wave and back: analogue feel, digital precision
  wave(x, w, h, t, ink) {
    const cy = h / 2, R = Math.min(w, h) * 0.22, m = (Math.sin(t * 0.8) + 1) / 2
    x.strokeStyle = `rgb(${ink})`; x.lineWidth = 1.25; x.beginPath()
    for (let px = 0; px <= w; px += 2) {
      const sn = Math.sin(px * 0.045 - t * 3), y = cy - (sn * (1 - m) + Math.sign(sn) * m) * R
      px ? x.lineTo(px, y) : x.moveTo(px, y)
    }
    x.stroke()
    x.globalAlpha = 0.2; x.beginPath(); x.moveTo(0, cy); x.lineTo(w, cy); x.stroke(); x.globalAlpha = 1
  },
}

export default function AboutPage() {
  const rootRef = useRef(null)
  const [constellationPaused, setConstellationPaused] = useState(false)
  const [collagePaused, setCollagePaused] = useState(false)
  const [collageStep, setCollageStep] = useState(0)
  const [buildWeekPaused, setBuildWeekPaused] = useState(false)
  const [buildWeekStep, setBuildWeekStep] = useState(0)

  const collageRef = useRef(null)
  const buildWeekRef = useRef(null)
  const collageVisible = useInView(collageRef)
  const buildWeekVisible = useInView(buildWeekRef)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (collagePaused || !collageVisible || reducedMotion) return
    const id = setInterval(() => {
      setCollageStep((prev) => (prev + 1) % 5)
    }, 3200)
    return () => clearInterval(id)
  }, [collagePaused, collageVisible, reducedMotion])

  useEffect(() => {
    if (buildWeekPaused || !buildWeekVisible || reducedMotion) return
    const id = setInterval(() => {
      setBuildWeekStep((prev) => (prev + 1) % 8)
    }, 2800)
    return () => clearInterval(id)
  }, [buildWeekPaused, buildWeekVisible, reducedMotion])

  useEffect(() => {
    const root = rootRef.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const shownAt = new WeakMap()

    // Reveal on scroll, and count the stats up once
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return
      io.unobserve(e.target)
      e.target.classList.add('is-in')
      e.target.querySelectorAll('canvas').forEach((c) => shownAt.set(c, performance.now()))
      e.target.querySelectorAll('[data-count]').forEach((el) => {
        const end = +el.dataset.count, pad = +(el.dataset.pad || 0), suffix = el.dataset.suffix || '', t0 = performance.now()
        const step = (now) => {
          const p = still ? 1 : Math.min((now - t0) / 1600, 1)
          el.textContent = String(Math.round(end * (1 - (1 - p) ** 4))).padStart(pad, '0') + suffix
          if (p < 1) requestAnimationFrame(step)
        }
        step(t0)
      })
    }), { threshold: 0.2 })
    root.querySelectorAll('.about__reveal').forEach((el) => io.observe(el))

    // Scroll theme switcher: the last section whose top has crossed 80% of the viewport sets the theme.
    const sections = [...root.querySelectorAll('section[data-theme]')]
    let inkTo = 0, ink = 0, raf = 0
    const canvases = [...root.querySelectorAll('canvas[data-g]')]
    const visibleCanvases = new Set()
    const sizes = new WeakMap()
    const mouse = new WeakMap()

    const paint = (now) => {
      ink += (inkTo - ink) * (still ? 1 : 0.1)
      const v = Math.round(ink), rgb = `${v},${v},${v}`
      visibleCanvases.forEach((c) => {
        const r = sizes.get(c)
        if (!r || !c.width) return
        const x = c.getContext('2d'), t0 = shownAt.get(c)
        const p = still ? 1 : t0 ? Math.min((now - t0) / 1600, 1) : 0
        x.clearRect(0, 0, r.width, r.height)
        PAINTERS[c.dataset.g](x, r.width, r.height, still ? 0 : now / 1000, rgb, 1 - (1 - p) ** 3, mouse.get(c))
      })
    }

    const onScroll = () => {
      const trigger = window.innerHeight * 0.8
      let theme = 'light'
      sections.forEach((s) => { if (s.getBoundingClientRect().top <= trigger) theme = s.dataset.theme })
      root.dataset.theme = theme
      inkTo = theme === 'dark' ? 255 : 0
      if (still) paint(0)
    }

    const fit = (c) => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      const width = c.clientWidth, height = c.clientHeight
      sizes.set(c, { width, height })
      c.width = width * d; c.height = height * d
      c.getContext('2d').setTransform(d, 0, 0, d, 0, 0)
      if (still) paint(0)
    }
    const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target)))
    canvases.forEach((c) => {
      if (!c.closest('.about__reveal')) shownAt.set(c, performance.now())
      mouse.set(c, { x: -999, y: -999 })
      ro.observe(c)
    })

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    onScroll()

    const onMove = (e) => visibleCanvases.forEach((c) => {
      const r = c.getBoundingClientRect()
      mouse.set(c, { x: e.clientX - r.left, y: e.clientY - r.top })
    })
    const frame = (now) => {
      paint(now)
      raf = requestAnimationFrame(frame)
    }
    const syncCanvasLoop = () => {
      if (!visibleCanvases.size || document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (!still) {
        if (!raf) raf = requestAnimationFrame(frame)
      } else {
        paint(0)
      }
    }
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleCanvases.add(entry.target)
        else visibleCanvases.delete(entry.target)
      }
      syncCanvasLoop()
    })
    canvases.forEach(c => visibility.observe(c))
    document.addEventListener('visibilitychange', syncCanvasLoop)
    if (!still) window.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      io.disconnect(); ro.disconnect(); visibility.disconnect()
      document.removeEventListener('visibilitychange', syncCanvasLoop)
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <motion.main className="about" ref={rootRef} variants={pageFade} initial="initial" animate="animate" exit="exit">
      <SEO
        {...PAGE_SEO['/about']}
        canonicalUrl="https://www.flostudio.co/about"
        breadcrumbs={[
          { name: 'Home', item: 'https://www.flostudio.co/', url: 'https://www.flostudio.co/' },
          { name: 'About Flo Studios', item: 'https://www.flostudio.co/about', url: 'https://www.flostudio.co/about' },
        ]}
      />

      {/* Hero */}
      <section className="about__hero" data-theme="light">
        <canvas className="about__tiles" data-g="tiles" aria-hidden="true" />
        <div className="container about__hero-inner">
          <h1 className="about__title" aria-label="About Flo Studios: Built at the intersection of taste, motion, and technology.">
            {HERO_WORDS.map((w, i) => (
              <span key={i} className="about__word" aria-hidden="true"><i style={{ animationDelay: `${0.15 + i * 0.06}s` }}>{w}</i></span>
            ))}
            <span className="about__slot" aria-hidden="true">
              <b><em>technology.</em><em>taste.</em><em>motion.</em><em>technology.</em></b>
            </span>
          </h1>
          <p className="about__intro">
            We pair creative direction with technical rigor to build brands, digital products, and motion systems that endure. Our work ranges from AI products like C4Future and Relay to brand systems for ABSTRUCT and Peak Club.
          </p>
          <Link to="/work" className="about__pill">Explore work →</Link>
        </div>
      </section>

      {/* Studio photos */}
      <section className="about__strip" data-theme="light">
        <div className="about__strip-track">
          {[...IMAGES, ...IMAGES].map((img, i) => (
            <div className="about__strip-card" key={i} aria-hidden={i >= IMAGES.length}>
              <img src={img.src} alt={i < IMAGES.length ? img.alt : ''} loading="lazy" />
            </div>
          ))}
        </div>
      </section>

      {/* The Studio: Stats & Pillars */}
      <section className="about__who" data-theme="light">
        <div className="container">
          <div className="about__head about__reveal">
            <h2 className="about__h2">The Studio</h2>
            <p className="about__lead">
              Strategists, 3D artists, and creative technologists. Opinionated about detail, disciplined in execution, and committed to work that commands attention.
            </p>
          </div>

          <div className="about__bento">
            <div className="about__card about__reveal">
              <span className="about__num" data-count="20">0</span>
              <div className="about__ruler" aria-hidden="true" />
              <h3 className="about__card-title">Years</h3>
              <p className="about__card-text">Building digital products and brands.</p>
            </div>
            <div className="about__card about__reveal">
              <span className="about__num" data-count="350" data-suffix="+">0</span>
              <canvas className="about__graphic" data-g="crowd" aria-hidden="true" />
              <h3 className="about__card-title">Craftspeople</h3>
              <p className="about__card-text">Designers, directors, and technologists.</p>
            </div>
            <div className="about__card about__reveal">
              <span className="about__num" data-count="2" data-pad="2">0</span>
              <canvas className="about__graphic" data-g="pins" aria-hidden="true" />
              <h3 className="about__card-title">Studios</h3>
              <p className="about__card-text">London · Remote</p>
            </div>

            <div className="about__card about__hub about__reveal">
              <svg className="about__arcs" viewBox="0 0 1200 220" aria-hidden="true">
                {ARCS.map((d, i) => (
                  <g key={i}>
                    <path id={`about-arc-${i}`} className="about__arc" pathLength="1" d={d} style={{ transitionDelay: `${i * 0.15}s` }} />
                    <circle r="4" className="about__pulse">
                      <animateMotion dur="3.2s" begin={`${i * 0.6}s`} repeatCount="indefinite"><mpath href={`#about-arc-${i}`} /></animateMotion>
                    </circle>
                  </g>
                ))}
              </svg>
              <div className="about__hub-logo"><FloLogo height="22px" ariaLabel="" aria-hidden="true" /></div>
              <div className="about__pillars">
                {PILLARS.map((p) => (
                  <div className="about__pillar" key={p.title}>
                    <canvas data-g={p.glyph} aria-hidden="true" />
                    <h3 className="about__card-title">{p.title}</h3>
                    <p className="about__card-text">{p.text}</p>
                  </div>
                ))}
              </div>
              <Link to="/services" className="about__pill">Explore services →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Co-Founders */}
      <section className="about__leadership" data-theme="light">
        <div className="container">
          <div className="about__head about__reveal">
            <h2 className="about__h2">Co-Founders</h2>
            <p className="about__lead">Led with intention. Built for what's next.</p>
          </div>
          <div className="about__leaders">
            {LEADERS.map((leader, i) => (
              <a
                href={leader.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="about__leader about__reveal"
                key={leader.name}
                style={{ '--i': i }}
                aria-label={`${leader.name} | ${leader.role} at Flo Studios (LinkedIn)`}
              >
                {leader.image ? (
                  <img src={leader.image} alt={`${leader.name} | ${leader.role} at Flo Studios`} loading="lazy" />
                ) : (
                  <div className="about__leader-placeholder" aria-hidden="true">
                    <span className="about__leader-monogram">{leader.initials}</span>
                    <FloLogo height="24px" color="rgba(255, 255, 255, 0.16)" />
                  </div>
                )}
                <svg className="about__leader-frame" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true">
                  <rect pathLength="1" x="0.5" y="0.5" width="99" height="124" rx="5" vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="about__scan" aria-hidden="true" />
                <div className="about__leader-info">
                  <div className="about__leader-meta">
                    <h3 className="about__leader-name">{leader.name}</h3>
                    <p className="about__leader-role">{leader.role}</p>
                  </div>
                  <span className="about__leader-badge">
                    <svg className="about__leader-badge-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                    <span>LinkedIn ↗</span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Section 1: Who We Are (Image 1) ── */}
      <section className="about-split about__who-v2" data-theme="light">
        <div className="container about-split__container">
          <div className="about-split__content about__reveal">
            <h2 className="about-split__title">Who we are</h2>
            <p className="about-split__text">
              We’re a team of strategists, designers, developers, and creators who got tired of watching good ideas get diluted from one handoff to the next. So we built a studio where the people who shape the idea are the same people who see it through to launch.
            </p>
            <p className="about-split__text">
              Curious, detail-obsessed, and opinionated about the work, all of us accountable for what it becomes.
            </p>
            <div className="about-split__cta">
              <Link to="/services" className="about-split__btn">
                <span>See our services</span>
                <span className="about-split__arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className="about-split__visual about__reveal">
            <div
              className={`about-constellation-card ${constellationPaused ? 'is-paused' : ''}`}
              aria-label="The founders of Flo Studios and the studio's projects"
            >
              {CONSTELLATION.map((node, idx) => (
                <div
                  key={node.alt}
                  className={`about-constellation__node${node.founder ? ' about-constellation__node--founder' : ''}`}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    '--size': node.size,
                    animationDelay: `${(idx * 0.36) % 3.6}s`,
                    animationDuration: `${3.8 + ((idx % 5) * 0.6)}s`
                  }}
                  title={node.alt}
                >
                  <img src={node.img} alt={node.alt} loading="lazy" />
                </div>
              ))}

              {/* Pause/Play Controller */}
              <button
                type="button"
                className="about-card-ctrl"
                onClick={() => setConstellationPaused(!constellationPaused)}
                aria-label={constellationPaused ? 'Play constellation animation' : 'Pause constellation animation'}
              >
                {constellationPaused ? '▶' : '❚❚'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: How We Work (Image 2) ── */}
      <section className="about-split about-split--reverse about__how-v2" data-theme="light">
        <div className="container about-split__container">
          <div className="about-split__visual about__reveal">
            <div
              ref={collageRef}
              className={`about-collage-card ${collagePaused ? 'is-paused' : ''}`}
              aria-label="Studio collaborative process collage"
            >
              <div className="about-collage__grid">
                {/* Yellow Sticky Miro Board */}
                <div className="about-collage__item about-collage__item--notes">
                  <div className="about-collage__notes-header">I wonder...</div>
                  <div className="about-collage__notes-grid">
                    <span className="about-collage__sticky">Designers who code</span>
                    <span className="about-collage__sticky">Zero handoffs</span>
                    <span className="about-collage__sticky">Strategy + Craft</span>
                    <span className="about-collage__sticky">Built for scale</span>
                  </div>
                </div>

                {/* Wireframe Flow */}
                <div className="about-collage__item about-collage__item--wireframe">
                  <div className="about-collage__wireframe-bar" />
                  <div className="about-collage__wireframe-lines">
                    <div className="about-collage__line about-collage__line--pill" />
                    <div className="about-collage__line" />
                    <div className="about-collage__line about-collage__line--short" />
                  </div>
                  <div className="about-collage__wireframe-btn">Confirm Flow</div>
                </div>

                {/* Studio Floor Photo */}
                <div className="about-collage__item about-collage__item--photo-floor">
                  <img
                    src="/work/abstruct/web/billboard.webp"
                    alt="ABSTRUCT billboard"
                    loading="lazy"
                  />
                </div>

                {/* Dark UI Mobile Mockup */}
                <div className="about-collage__item about-collage__item--dark-ui">
                  <div className="about-collage__dark-dot" />
                  <div className="about-collage__dark-graph" />
                  <div className="about-collage__dark-row" />
                </div>

                {/* Studio Timber Table Meeting */}
                <div className="about-collage__item about-collage__item--photo-table">
                  <img
                    src="/work/peak-club/peak-mockup.webp"
                    alt="Peak Club app and brand mockups"
                    loading="lazy"
                  />
                </div>

                {/* Whiteboard / Architecture Sprint Board */}
                <div className="about-collage__item about-collage__item--board">
                  <img
                    src="/work/drone-sim/dashboard.webp"
                    alt="Drone path planning dashboard"
                    loading="lazy"
                  />
                </div>
              </div>

              {/* Bottom Carousel Controls */}
              <div className="about-card-footer">
                <button
                  type="button"
                  className="about-card-ctrl about-card-ctrl--relative"
                  onClick={() => setCollagePaused(!collagePaused)}
                  aria-label={collagePaused ? 'Play collage rotation' : 'Pause collage rotation'}
                >
                  {collagePaused ? '▶' : '❚❚'}
                </button>
                <div className="about-card-dashes" role="tablist" aria-label="Process slides">
                  {[0, 1, 2, 3, 4].map((step) => (
                    <button
                      key={step}
                      type="button"
                      className={`about-card-dash ${collageStep === step ? 'is-active' : ''}`}
                      onClick={() => setCollageStep(step)}
                      aria-label={`Go to slide ${step + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="about-split__content about__reveal">
            <h2 className="about-split__title">How we work</h2>
            <p className="about-split__lead">
              A specialist for every stage, and one pipeline connecting all of them.
            </p>
            <p className="about-split__text">
              Most founders end up stitching together a strategy agency, a freelance designer, and an offshore dev team, with nobody owning the whole thing. We run all 11 stages of our pipeline, with a specialist leading each one and the full context carried forward.
            </p>
            <p className="about-split__text">
              That way the intent behind the product travels with it from the first conversation to launch and beyond, which you can see in the quality of the work and in how quickly it gets there. We hold a high bar, stay curious, and own the outcome.
            </p>
            <p className="about-split__prompt">
              Think you'd be a good addition to the team?
            </p>
            <div className="about-split__cta">
              <Link to="/careers" className="about-split__btn">
                <span>View open roles</span>
                <span className="about-split__arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 3: Flo Winter 2027 Startup Directory (Image 4) ── */}
      <section className="about-split about__build-week" data-theme="light">
        <div className="container about-split__container">
          <div className="about-split__content about__reveal">
            <h2 className="about-split__title">Flo Winter 2027 Startup Directory</h2>
            <p className="about-split__text">
              We don’t take on every project, and that’s deliberate. Each season we choose a small group of founders whose products we believe in and build alongside them from the first conversation to launch.
            </p>
            <p className="about-split__text">
              For Winter 2027, we’re open to inquiries from founders with a product they want to bring to life. Apply through our contact page and tell us about your idea, the stage you’re at, and what you’re hoping to build.
            </p>
            <p className="about-split__text">
              Founders we shortlist are carried through our full pipeline, from requirements and market research to design, development, QA, and launch, with a specialist leading every stage and one studio accountable for the whole build.
            </p>
            <div className="about-split__cta">
              <Link to="/contact" className="about-split__btn">
                <span>Apply via Contact</span>
                <span className="about-split__arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className="about-split__visual about__reveal">
            <div
              ref={buildWeekRef}
              className={`about-build-week-card ${buildWeekPaused ? 'is-paused' : ''}`}
              aria-label="Flo Winter 2027 Startup Directory card"
            >
              <div className="about-build-week__visual-wrap">
                <div className="about-build-week__mark">
                  <FloLogo height="56px" color="#0e0e12" />
                  <strong>Winter 2027</strong>
                  <span>Startup Directory</span>
                </div>
              </div>

              {/* Bottom Carousel Controls */}
              <div className="about-card-footer">
                <button
                  type="button"
                  className="about-card-ctrl about-card-ctrl--relative"
                  onClick={() => setBuildWeekPaused(!buildWeekPaused)}
                  aria-label={buildWeekPaused ? 'Play build week slideshow' : 'Pause build week slideshow'}
                >
                  {buildWeekPaused ? '▶' : '❚❚'}
                </button>
                <div className="about-card-dashes" role="tablist" aria-label="Build week highlights">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((step) => (
                    <button
                      key={step}
                      type="button"
                      className={`about-card-dash ${buildWeekStep === step ? 'is-active' : ''}`}
                      onClick={() => setBuildWeekStep(step)}
                      aria-label={`Highlight ${step + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 4: Team Addition Callout Banner (Image 3) ── */}
      <section className="about-banner-section" data-theme="light">
        <div className="container about-banner-section__container about__reveal">
          <div className="about-banner-card">
            {/* Background matrix of soft rounded squares / tiles */}
            <svg
              className="about-banner-card__tiles"
              viewBox="0 0 1020 280"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              {/* Row 0 */}
              <rect x="20" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="88" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="156" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="224" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="292" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="360" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="428" y="16" width="56" height="56" rx="12" fill="#e2e2e6" />
              <rect x="496" y="16" width="56" height="56" rx="12" fill="#eaebee" />
              <rect x="564" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="632" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="700" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="768" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="836" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="904" y="16" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />

              {/* Row 1 */}
              <rect x="20" y="84" width="56" height="56" rx="12" fill="#f2f2f5" />
              <rect x="88" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="156" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="224" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="292" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="360" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="428" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="496" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="564" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="632" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="700" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="768" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="836" y="84" width="56" height="56" rx="12" fill="#f2f2f5" />
              <rect x="904" y="84" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />

              {/* Row 2 */}
              <rect x="20" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="88" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="156" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="224" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="292" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="360" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="428" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="496" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="564" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="632" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="700" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="768" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="836" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="904" y="152" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />

              {/* Row 3 */}
              <rect x="20" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="88" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="156" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="224" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="292" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="360" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="428" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="496" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="564" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="632" y="220" width="56" height="56" rx="12" fill="#e9eaed" />
              <rect x="700" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="768" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="836" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
              <rect x="904" y="220" width="56" height="56" rx="12" fill="#fafafb" stroke="rgba(0,0,0,0.03)" />
            </svg>

            <div className="about-banner-card__content">
              <h2 className="about-banner-card__title">
                Think you'd be a good<br />addition to our team?
              </h2>
            </div>

            <div className="about-banner-card__cta">
              <Link to="/careers" className="about-banner-card__circle" aria-label="Careers at Flo Studios">
                <div className="about-banner-card__dashed-ring" aria-hidden="true" />
                <div className="about-banner-card__circle-inner">
                  <span className="about-banner-card__circle-text">Careers</span>
                  <span className="about-banner-card__circle-arrow" aria-hidden="true">→</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </motion.main>
  )
}
