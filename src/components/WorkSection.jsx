import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MOTION_REELS } from '../data/motionReels'
import './WorkSection.css'


const WORK_ITEMS = [
  {
    title: 'C4Future ΓÇö Carbon Intelligence',
    slug: 'c4future',
    href: '/work/c4future',
    tags: ['development', 'product'],
    category: 'Climate AI',
    image: '/work/c4future/carbon-thumb.webp',
    metric: 'Carbon Intelligence',
    description: 'Estimate, explain, and compare product lifecycle emissions before production with XGBoost and TreeSHAP.',
    size: 'hero',
  },
  {
    title: 'Relay Collaboration Platform',
    slug: 'relay',
    href: '/work/relay',
    tags: ['development', 'product'],
    category: 'Team Messaging',
    image: '/work/relay/relay-thumb.webp',
    metric: 'AI Workspace',
    description: 'Team chat with a teammate built in ΓÇö unified channel architecture, live huddles, and autonomous workflows.',
    size: 'regular',
  },
  {
    title: 'SV Studio Showreel',
    slug: 'sv-showreel',
    tags: ['creator', 'motion', 'brand'],
    category: 'Direction & Animation',
    image: MOTION_REELS.sv.poster,
    videoWebm: MOTION_REELS.sv.webm,
    videoMp4: MOTION_REELS.sv.mp4,
    metric: 'Direction & Animation',
    description: 'Commercial brand direction, tactile physics simulation, and studio showreel montage.',
    size: 'large',
  },
  {
    title: 'Blitzit 2.0 Interface',
    slug: 'blitzit-motion',
    tags: ['creator', 'motion', 'product'],
    category: 'App & Micro-Interactions',
    image: MOTION_REELS.blitzit.poster,
    videoWebm: MOTION_REELS.blitzit.webm,
    videoMp4: MOTION_REELS.blitzit.mp4,
    metric: 'App & Micro-Interactions',
    description: 'Precision interaction design, spatial soundscapes, and fluid 60fps micro-interactions.',
    size: 'large',
  },
  {
    title: 'ABSTRUCT',
    slug: 'abstruct',
    href: '/work/abstruct',
    tags: ['creator', 'brand'],
    category: 'Brand Identity',
    image: '/work/abstruct/web/abstruct-thumb.webp',
    bgColor: '#c31c18',
    metric: 'Construction Identity',
    description: 'Monogram-led identity, visual system, and digital craft for a modern construction architecture firm.',
    size: 'regular',
  },
  {
    title: 'Apple Product Motion',
    slug: 'apple-motion',
    tags: ['creator', 'motion', 'product'],
    category: 'CGI & 3D Motion',
    image: MOTION_REELS.apple.poster,
    videoWebm: MOTION_REELS.apple.webm,
    videoMp4: MOTION_REELS.apple.mp4,
    metric: 'CGI & 3D Motion',
    description: 'Photorealistic CGI rendering, fluid dynamics, and 3D kinetic product motion.',
    size: 'large',
  },
  {
    title: 'Peak Club Snowboarding',
    slug: 'peak-club',
    href: '/work/peak-club',
    tags: ['creator', 'brand', 'product'],
    category: 'Alpine Apparel & Telemetry',
    image: '/work/peak-club/peak-head.webp',
    metric: 'Alpine Collective',
    description: 'Dynamic apparel identity, brand visual system, mobile app mockups, and winter campaign branding.',
    size: 'regular',
  },
  {
    title: 'Ember & Salt',
    slug: 'ember-salt',
    href: '/work/ember-salt',
    tags: ['creator', 'brand'],
    category: 'Hospitality & Dining',
    image: '/work/ember-salt/ember-fire.jpg',
    metric: 'Open-Fire Hearth',
    description: 'Seasonal open-fire dining experience inspired by land, sea, and flame.',
    size: 'regular',
  },
]

const FILTER_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'development', label: 'Development' },
  { id: 'creator', label: 'Creator' },
]


function hasWorkItemVideo(item) {
  return Boolean(item && (item.videoWebm || item.videoMp4 || item.video))
}

function ProjectGallery({ items }) {
  const viewport = useRef(null)
  const [active, setActive] = useState(0)
  const current = items[active]

  function selectProject(index) {
    const panel = viewport.current.children[index]
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    viewport.current.scrollTo({ top: panel.offsetTop, behavior: reducedMotion ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    const frame = viewport.current
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio > 0.5) setActive(Number(entry.target.dataset.index))
      }
    }, { root: frame, threshold: 0.51 })
    for (const panel of frame.children) observer.observe(panel)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="project-gallery">
      <div>
        <div className="project-gallery__stage" ref={viewport} tabIndex={0}
          role="region" aria-label="Project previews" data-lenis-prevent>
          {items.map((item, index) => (
            <div key={item.slug} data-index={index} className="project-gallery__slide">
              {index === active && hasWorkItemVideo(item) ? (
                <video controls playsInline preload="none" poster={item.image} aria-label={item.title}>
                  {item.videoWebm && <source src={item.videoWebm} type="video/webm" />}
                  {item.videoMp4 && <source src={item.videoMp4} type="video/mp4" />}
                </video>
              ) : <img src={item.image} alt={item.title} loading="lazy" decoding="async" />}
            </div>
          ))}
        </div>
        <div className="project-gallery__caption" aria-live="polite">
          <span>{current.category}</span>
          {current.href && <Link to={current.href} aria-label={`View ${current.title} case study`}>View case study ↗</Link>}
        </div>
      </div>
      <div className="project-gallery__index" role="group" aria-label="Choose a project">
        {items.map((item, index) => (
          <button key={item.slug} type="button" aria-pressed={active === index}
            onClick={() => selectProject(index)}>
            <small>{String(index + 1).padStart(2, '0')}</small>{item.title}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function WorkSection() {
  const [activeFilter, setActiveFilter] = useState('all')
  const items = activeFilter === 'all' ? WORK_ITEMS : WORK_ITEMS.filter(item => item.tags.includes(activeFilter))

  return (
    <section className="work-section" id="proof-of-work">
      <div className="container">
        {/* Section Header */}
        <div className="work-section__header">
          <div className="work-section__title-wrap">
            <h2 className="work-section__headline">
              Selected work across product engineering, AI systems, and motion.
            </h2>
          </div>

          <div className="work-section__filter-bar">
            <div className="work-section__filters" role="group" aria-label="Filter case studies">
              {FILTER_CATEGORIES.map((cat) => {
                const isActive = activeFilter === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`work-section__filter ${isActive ? 'work-section__filter--active' : ''}`}
                    onClick={() => setActiveFilter(cat.id)}
                  >
                    <span className="work-section__filter-label">{cat.label}</span>
                  </button>
                )
              })}
            </div>
            <div className="work-section__filter-meta">
              <span>{items.length} Featured Works</span>
            </div>
          </div>
        </div>

        <ProjectGallery key={activeFilter} items={items} />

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
