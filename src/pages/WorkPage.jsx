import { observeVideoPlayback } from '../utils/observeVisibility'
import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SEO from '../components/SEO'
import { FEATURED_DUO_PAIRS, CATALOG_ITEMS } from '../data/workCatalog'
import './WorkPage.css'

const FILTER_ITEMS = [
  { id: 'all', label: 'ALL' },
  { id: 'brand', label: 'BRAND' },
  { id: 'marketing', label: 'MARKETING' },
  { id: 'product', label: 'PRODUCT' },
]

const DISPLAY_MODES = [
  { id: 'stack', label: 'STACK' },
  { id: 'grid', label: 'GRID' },
]

const springBead = {
  type: 'spring',
  stiffness: 440,
  damping: 34,
  mass: 0.5,
}

function ProjectLink({ href, external, children, className, ariaLabel }) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    )
  }
  return (
    <Link to={href || '/work'} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  )
}

function CardMedia({ item }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    return observeVideoPlayback(video, 0.05)
  }, [item.video])

  return (
    <div
      className={`media-box ${item.isFrame ? 'media-box--frame' : ''}`}
      style={{
        aspectRatio: item.aspectRatio,
        backgroundColor: item.bgColor || undefined,
      }}
    >
      {item.video ? (
        <video
          ref={videoRef}
          src={item.video}
          poster={item.image}
          muted
          loop
          playsInline
          className="media-video"
          preload="none"
        />
      ) : (
        <img
          src={item.image}
          alt={item.client}
          loading="lazy"
          decoding="async"
          style={item.bgColor ? { backgroundColor: item.bgColor } : undefined}
        />
      )}
      <div className="media-playback-btn" aria-hidden="true">
        <span>{item.video ? '▶' : '||'}</span>
      </div>
    </div>
  )
}

function FeaturedCard({ item, size }) {
  return (
    <article className={`work-card-featured work-card--${size}`}>
      <ProjectLink href={item.href} external={item.external} className="work-card-featured__media-link" ariaLabel={`View ${item.client}`}>
        <CardMedia item={item} />
      </ProjectLink>
      <div className="work-card-featured__meta">
        <p className="client-name">{item.client}</p>
        <h2 className="project-title">{item.title}</h2>
        <p className="project-tag">{item.tag}</p>
      </div>
    </article>
  )
}

export default function WorkPage() {
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState('stack')

  const matchesFilter = (item) => {
    if (!item) return false
    if (filter === 'all') return true
    return item.category === filter || (item.tag && item.tag.toLowerCase().includes(filter))
  }

  // Filter pairs for Stack view
  const filteredDuoRows = FEATURED_DUO_PAIRS.filter((row) => {
    return matchesFilter(row.left) || matchesFilter(row.right)
  })

  // Filter items for 6-column catalog
  const filteredCatalog = CATALOG_ITEMS.filter(matchesFilter)

  return (
    <main className="instrument-work-page">
      <SEO
        title="Work | Flo Studios"
        description="We create beautiful, functional, technology-forward work that elevates and unifies experiences across all brand surfaces."
        canonicalUrl="https://www.flostudio.co/work"
        breadcrumbs={[
          { name: 'Home', item: 'https://www.flostudio.co/', url: 'https://www.flostudio.co/' },
          { name: 'Work', item: 'https://www.flostudio.co/work', url: 'https://www.flostudio.co/work' },
        ]}
      />

      {/* ─── Giant Edge-to-Edge Wordmark Header (Exact Instrument.com Top) ─── */}
      <div className="work-page__wordmark-wrap">
        <Link to="/" className="work-page__wordmark-link" aria-label="Flo Studios Home">
          <span className="sr-only">FLO STUDIOS</span>
          <span className="work-page__wordmark" aria-hidden="true">FLO STUDIOS</span>
        </Link>
      </div>

      {/* ─── Sticky Abacus Toolbar (#filter-nav) ─── */}
      <section id="filter-nav" className="filter-nav-wrapper">
        <div className="filter-nav">
          {/* Primary Abacus (FILTER: ALL, BRAND, MARKETING, PRODUCT) */}
          <div className="filter-nav__primary">
            <div className="nav abacus">
              <ul className="nav__list" role="tablist" aria-label="Filter work by category">
                <li className="label">
                  <span>FILTER:</span>
                </li>
                {FILTER_ITEMS.map((item) => {
                  const isActive = filter === item.id.toLowerCase()
                  return (
                    <li key={item.id} className={isActive ? 'active' : ''}>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`button-small button-abacus ${isActive ? 'button-abacus--active' : ''}`}
                        onClick={() => setFilter(item.id.toLowerCase())}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="workFilterBead"
                            className="bead"
                            transition={springBead}
                          />
                        )}
                        <span className="shape">
                          <span className="label">{item.label}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          {/* Secondary Abacus (DISPLAY: STACK, GRID) */}
          <div className="filter-nav__secondary">
            <div className="nav abacus">
              <ul className="nav__list" role="radiogroup" aria-label="Display mode">
                <li className="label">
                  <span>DISPLAY:</span>
                </li>
                {DISPLAY_MODES.map((mode) => {
                  const isActive = view === mode.id.toLowerCase()
                  return (
                    <li key={mode.id} className={isActive ? 'active' : ''}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        className={`button-small button-abacus ${isActive ? 'button-abacus--active' : ''}`}
                        onClick={() => setView(mode.id.toLowerCase())}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="workDisplayBead"
                            className="bead"
                            transition={springBead}
                          />
                        )}
                        <span className="shape">
                          <span className="icon">
                            {mode.id === 'stack' ? (
                              <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <path
                                  d="M12.9782 2.04883H3.41542C2.66094 2.04883 2.04932 2.66046 2.04932 3.41494V12.9777C2.04932 13.7322 2.66094 14.3438 3.41542 14.3438H12.9782C13.7327 14.3438 14.3443 13.7322 14.3443 12.9777V3.41494C14.3443 2.66046 13.7327 2.04883 12.9782 2.04883Z"
                                  stroke="currentColor"
                                  strokeWidth="1.025"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M5.80583 6.83041C6.37169 6.83041 6.83041 6.37169 6.83041 5.80583C6.83041 5.23997 6.37169 4.78125 5.80583 4.78125C5.23997 4.78125 4.78125 5.23997 4.78125 5.80583C4.78125 6.37169 5.23997 6.83041 5.80583 6.83041Z"
                                  stroke="currentColor"
                                  strokeWidth="1.025"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M14.3444 10.2463L10.9291 6.83105L3.41553 14.3446"
                                  stroke="currentColor"
                                  strokeWidth="1.025"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            ) : (
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <path d="M6.66667 2H2V6.66667H6.66667V2Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M14 2H9.33333V6.66667H14V2Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M14 9.33333H9.33333V14H14V9.33333Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M6.66667 9.33333H2V14H6.66667V9.33333Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </span>
                          <span className="label">{mode.label}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Page Intro Statement (Instrument Serif Condensed Display) ─── */}
      <section className="page-intro" aria-label="We create beautiful, functional, technology-forward work that elevates and unifies experiences across all brand surfaces.">
        <div className="page-intro__wrapper">
          <h1 className="page-intro__text">
            We create beautiful, functional, technology-forward work that elevates and unifies experiences across all brand surfaces.
          </h1>
        </div>
      </section>

      {/* ─── Main Content Container ─── */}
      <div className="work-display-container">
        {view === 'stack' ? (
          /* ── Asymmetric Duo Rows (Stack Mode: Each Project Shown Once Without Repeating) ── */
          <section className="work-duo-showcase" aria-label="Featured projects stack">
            {filteredDuoRows.map((row) => (
              <div key={row.id} className={`work-duo-row work-duo-row--${row.layout}`}>
                {matchesFilter(row.left) && <FeaturedCard item={row.left} size={row.layout.split('-')[0]} />}
                {matchesFilter(row.right) && <FeaturedCard item={row.right} size={row.layout.split('-')[1]} />}
              </div>
            ))}
          </section>
        ) : (
          /* ── Full Grid Mode: Comprehensive 6-Column Grid (Each Project Shown Once) ── */
          <section className="catalog-section" aria-label="Project grid catalog">
            <div className="catalog-grid catalog-grid--full">
              {filteredCatalog.map((item) => (
                <article key={item.href} className="catalog-card">
                  <ProjectLink
                    href={item.href}
                    external={item.external}
                    className="catalog-card__link"
                    ariaLabel={item.catalogTitle}
                  >
                    <div
                      className="catalog-card__media"
                      style={item.bgColor ? { backgroundColor: item.bgColor } : undefined}
                    >
                      <img
                        src={item.image}
                        alt={item.catalogTitle}
                        loading="lazy"
                        style={item.bgColor ? { backgroundColor: item.bgColor } : undefined}
                      />
                    </div>
                  </ProjectLink>
                  <h3 className="catalog-card__client">{item.catalogTitle}</h3>
                  <p className="catalog-card__tag">{item.tag}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ─── Bottom Outro Statement (Exact Instrument.com .text-tout) ─── */}
      <section className="text-tout" aria-label="Studio services manifesto">
        <div className="text-tout__wrapper">
          <p className="text-tout__text">
            To create brand experiences of the highest caliber, we take a multi-disciplinary approach to our work by seamlessly integrating strategy, creative, and technology, and staying in close partnership with our clients.
          </p>
          <div className="text-tout__cta">
            <Link to="/services" className="button-x-large">
              <span className="shape">
                <span className="label">View our services</span>
                <span className="icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M5 12H19" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12 5L19 12L12 19" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
