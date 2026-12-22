import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MOTION_REELS } from '../data/motionReels'
import { observeVisibility } from '../utils/observeVisibility'
import { dwell, layoutCards, stageMetrics } from '../utils/workGalleryLayout'
import './WorkSection.css'

gsap.registerPlugin(ScrollTrigger)

const WORK_ITEMS = [
  {
    title: 'C4Future - Carbon Intelligence',
    slug: 'c4future',
    label: 'C4Future',
    href: '/work/c4future',
    category: 'Climate AI',
    image: '/work/c4future/carbon-thumb.webp',
  },
  {
    title: 'Relay Collaboration Platform',
    slug: 'relay',
    label: 'Relay',
    href: '/work/relay',
    category: 'Team Messaging',
    image: '/work/relay/relay-thumb.webp',
  },
  {
    title: 'SV Studio Showreel',
    slug: 'sv-showreel',
    label: 'SV Showreel',
    href: '/work/sv-showreel',
    category: 'Direction & Animation',
    image: MOTION_REELS.sv.poster,
    videoWebm: MOTION_REELS.sv.webm,
    videoMp4: MOTION_REELS.sv.mp4,
    videoWebmMobile: MOTION_REELS.sv.webmMobile,
    videoMp4Mobile: MOTION_REELS.sv.mp4Mobile,
  },
  {
    title: 'Blitzit 2.0 Interface',
    slug: 'blitzit-motion',
    label: 'Blitzit 2.0',
    href: '/work/blitzit-motion',
    category: 'App & Micro-Interactions',
    image: MOTION_REELS.blitzit.poster,
    videoWebm: MOTION_REELS.blitzit.webm,
    videoMp4: MOTION_REELS.blitzit.mp4,
    videoWebmMobile: MOTION_REELS.blitzit.webmMobile,
    videoMp4Mobile: MOTION_REELS.blitzit.mp4Mobile,
  },
  {
    title: 'ABSTRUCT',
    slug: 'abstruct',
    label: 'Abstruct',
    href: '/work/abstruct',
    category: 'Brand Identity',
    image: '/work/abstruct/web/abstruct-thumb.webp',
  },
  {
    title: 'Apple Product Motion',
    slug: 'apple-motion',
    label: 'Apple Motion',
    href: '/work/apple-motion',
    category: 'CGI & 3D Motion',
    image: MOTION_REELS.apple.poster,
    videoWebm: MOTION_REELS.apple.webm,
    videoMp4: MOTION_REELS.apple.mp4,
    videoWebmMobile: MOTION_REELS.apple.webmMobile,
    videoMp4Mobile: MOTION_REELS.apple.mp4Mobile,
  },
  {
    title: 'Peak Club Snowboarding',
    slug: 'peak-club',
    label: 'Peak Club',
    href: '/work/peak-club',
    category: 'Alpine Apparel & Telemetry',
    image: '/work/peak-club/peak-head.webp',
  },
  {
    title: 'Ember & Salt',
    slug: 'ember-salt',
    label: 'Ember & Salt',
    href: '/work/ember-salt',
    category: 'Hospitality & Dining',
    image: '/work/ember-salt/ember-fire.webp',
  },
]

function hasWorkItemVideo(item) {
  return Boolean(item && (item.videoWebm || item.videoMp4 || item.video))
}

function PreviewVideo({ item }) {
  const [playing, setPlaying] = useState(false)
  return (
    <video className={playing ? 'is-playing' : undefined} autoPlay muted loop playsInline
      preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)}>
      {item.videoWebmMobile && <source src={item.videoWebmMobile} type="video/webm" media="(max-width: 768px)" />}
      {item.videoMp4Mobile && <source src={item.videoMp4Mobile} type="video/mp4" media="(max-width: 768px)" />}
      {item.videoWebm && <source src={item.videoWebm} type="video/webm" />}
      {item.videoMp4 && <source src={item.videoMp4} type="video/mp4" />}
    </video>
  )
}

function ProjectGallery({ items }) {
  const track = useRef(null)
  const stage = useRef(null)
  const cursor = useRef(null)
  const followCursor = useRef(null)
  const cards = useRef([])
  const names = useRef([])
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(false)
  const [previewing, setPreviewing] = useState(-1)

  // GSAP eases the gallery towards the page scroll; positions are written directly, without React renders
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const state = { progress: 0 }
    let mounted = true
    let metrics
    let height

    const draw = () => {
      // Reverting the tween on unmount renders it once more, after React has cleared the refs
      if (!mounted) return
      const { cardWidth, cardHeight, centerX, compact } = metrics
      const position = dwell(state.progress * (items.length - 1))

      layoutCards(items.length, position, metrics).forEach((card, i) => {
        const el = cards.current[i]
        el.style.transform = `translate3d(${centerX - cardWidth / 2}px, ${card.y - cardHeight / 2}px, 0)`
        el.style.setProperty('--inset-x', `${(cardWidth - card.width) / 2}px`)
        el.style.setProperty('--inset-y', `${(cardHeight - card.height) / 2}px`)
        el.style.setProperty('--focus', card.focus)
      })

      if (!compact) {
        const rows = items.map((_, i) => Math.max(0, 1 - Math.abs(i - position)))
        let y = (height - rows.reduce((sum, focus) => sum + 24 + 14 * focus, 0)) / 2
        rows.forEach((focus, i) => {
          const row = 24 + 14 * focus
          names.current[i].style.transform = `translate3d(0, ${y + row / 2 - 19}px, 0) scale(${0.62 + 0.38 * focus})`
          names.current[i].style.setProperty('--focus', focus)
          y += row
        })
      }
      setActive(Math.round(position))
    }

    const measure = () => {
      if (!stage.current) return
      height = stage.current.offsetHeight
      metrics = stageMetrics(stage.current.offsetWidth, height)
      stage.current.style.setProperty('--card-w', `${metrics.cardWidth}px`)
      stage.current.style.setProperty('--card-h', `${metrics.cardHeight}px`)
      draw()
    }
    measure()

    const ctx = gsap.context(() => {
      gsap.to(state, {
        progress: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: {
          trigger: track.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? true : 1,
        },
      })
      followCursor.current = {
        x: gsap.quickTo(cursor.current, 'x', { duration: 0.35, ease: 'power3' }),
        y: gsap.quickTo(cursor.current, 'y', { duration: 0.35, ease: 'power3' }),
      }
    })

    // Update ScrollTrigger in the same frame Lenis moves the page
    const lenis = window.__lenis
    lenis?.on('scroll', ScrollTrigger.update)

    const resize = new ResizeObserver(measure)
    resize.observe(stage.current)
    document.fonts?.ready.then(() => { if (mounted) ScrollTrigger.refresh() })

    return () => {
      mounted = false
      lenis?.off('scroll', ScrollTrigger.update)
      resize.disconnect()
      ctx.revert()
    }
  }, [items])

  useEffect(() => observeVisibility(stage.current, setVisible), [])

  // Start a motion preview only once the visitor settles on that project
  useEffect(() => {
    if (!visible || !hasWorkItemVideo(items[active])) return
    if (navigator.connection?.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setPreviewing(active), 450)
    return () => {
      clearTimeout(timer)
      setPreviewing(-1)
    }
  }, [active, items, visible])

  function showProject(index) {
    const range = track.current.offsetHeight - stage.current.offsetHeight
    const step = items.length > 1 ? range / (items.length - 1) : 0
    const top = window.scrollY + track.current.getBoundingClientRect().top + step * index
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.6, easing: gsap.parseEase('power3.inOut') })
    else window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  function moveCursor(event) {
    const box = stage.current.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = event.clientY - box.top
    // Appear at the pointer on entry, then trail it smoothly
    const entering = event.type === 'pointerenter'
    followCursor.current?.x(x, entering ? x : undefined)
    followCursor.current?.y(y, entering ? y : undefined)
  }

  return (
    <div className="project-gallery" ref={track} style={{ '--steps': items.length - 1 }}>
      <div className="project-gallery__stage" ref={stage} onPointerEnter={moveCursor} onPointerMove={moveCursor}>
        <div className="project-gallery__index" role="group" aria-label="Choose a project">
          {items.map((item, index) => (
            <button key={item.slug} type="button" ref={(el) => { names.current[index] = el }}
              aria-current={active === index ? 'true' : undefined} onClick={() => showProject(index)}>
              {item.label}
            </button>
          ))}
        </div>

        {items.map((item, index) => (
          <Link key={item.slug} to={item.href} className="project-gallery__card"
            ref={(el) => { cards.current[index] = el }}
            aria-label={`View ${item.title} case study, ${item.category}`}
            onFocus={(event) => { if (event.target.matches(':focus-visible')) showProject(index) }}>
            <span className="project-gallery__media">
              <img src={item.image} alt="" loading="lazy" decoding="async" draggable="false" />
              {previewing === index && <PreviewVideo item={item} />}
            </span>
            <span className="project-gallery__number project-gallery__number--left" aria-hidden="true">({index + 1})</span>
            <span className="project-gallery__number project-gallery__number--right" aria-hidden="true">({index + 1})</span>
            <span className="project-gallery__name" aria-hidden="true">({index + 1}) {item.label}</span>
          </Link>
        ))}

        <span className="project-gallery__cursor" ref={cursor} aria-hidden="true"><span>View</span></span>
      </div>
    </div>
  )
}

export default function WorkSection() {
  return (
    <section className="work-section" id="proof-of-work">
      <h2 className="sr-only">Selected work across product engineering, AI systems, and motion.</h2>

      <ProjectGallery items={WORK_ITEMS} />

      <div className="container">
        {/* Footer Link */}
        <div className="work-section__cta">
          <Link to="/work" className="work-section__cta-link" aria-label="View all Flo Studios work and case studies">
            View All Work ({WORK_ITEMS.length})
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
}
