import { Suspense, useEffect, useRef } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import * as m from 'framer-motion/m'
import { SITE_URL } from '../data/site'
import { caseStudySeo } from '../data/seo'
import { CASE_STUDIES } from '../data/caseStudiesData'
import { pageFade } from '../utils/pageTransitions'
import { lazyWithRetry } from '../utils/lazyWithRetry'
import SEO from '../components/SEO'
import './ProjectCaseStudy.css'

// Each project has its own page, downloaded only when someone opens it
const WORLDS = {
  'drone-sim': lazyWithRetry(() => import('./projects/DroneSim.jsx')),
  c4future: lazyWithRetry(() => import('./projects/C4Future.jsx')),
  'ember-salt': lazyWithRetry(() => import('./projects/EmberSalt.jsx')),
  relay: lazyWithRetry(() => import('./projects/Relay.jsx')),
  'peak-club': lazyWithRetry(() => import('./projects/PeakClub.jsx')),
  'apple-motion': lazyWithRetry(() => import('./projects/AppleMotion.jsx')),
  'blitzit-motion': lazyWithRetry(() => import('./projects/BlitzitMotion.jsx')),
  'sv-showreel': lazyWithRetry(() => import('./projects/SvShowreel.jsx')),
}

/** Reveals content as it arrives and lets the background follow the section being read. */
function usePageBehaviour(rootRef, footer) {
  useEffect(() => {
    const root = rootRef.current
    document.body.classList.add('px-page')
    document.body.style.setProperty('--px-foot', footer)

    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      reveal.unobserve(entry.target)
      entry.target.classList.add('is-in')
    }), { threshold: 0.12 })
    const seen = new WeakSet()
    const collect = () => root.querySelectorAll('.px-in').forEach((el) => {
      if (seen.has(el)) return
      seen.add(el)
      reveal.observe(el)
    })
    collect()
    // The project's own page and its lazy sections arrive after this runs
    const arrivals = new MutationObserver(() => { collect(); follow() })
    arrivals.observe(root, { childList: true, subtree: true })

    function follow() {
      let tone = ''
      root.querySelectorAll('section[data-tone]').forEach((s) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.6) tone = s.dataset.tone })
      if (root.dataset.tone !== tone) root.dataset.tone = tone
    }
    follow()
    window.addEventListener('scroll', follow, { passive: true })
    return () => {
      reveal.disconnect()
      arrivals.disconnect()
      window.removeEventListener('scroll', follow)
      document.body.classList.remove('px-page')
      document.body.style.removeProperty('--px-foot')
    }
  }, [rootRef, footer])
}

function CaseStudy({ project }) {
  const rootRef = useRef(null)
  const World = WORLDS[project.slug]
  const url = `${SITE_URL}/work/${project.slug}`
  const studio = { '@type': 'Organization', name: 'Flo Studios', url: `${SITE_URL}/` }
  usePageBehaviour(rootRef, project.footerColor || project.bgColor)

  return (
    <m.main className={`px px--${project.slug}`} ref={rootRef} variants={pageFade} initial="initial" animate="animate">
      <SEO
        {...caseStudySeo(project)}
        canonicalUrl={url}
        breadcrumbs={[
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Work', url: `${SITE_URL}/work` },
          { name: project.title, url },
        ]}
        schema={[{
          '@type': 'CreativeWork',
          '@id': `${url}#case-study`,
          headline: `${project.title} Case Study`,
          name: project.title,
          description: project.leadQuote || project.leadText,
          genre: project.discipline,
          creator: studio,
          publisher: studio,
        }]}
      />
      <h1 className="sr-only">{project.title}</h1>
      <Suspense fallback={<div style={{ minHeight: '100vh', background: project.bgColor }} />}>
        <World project={project} />
      </Suspense>
    </m.main>
  )
}

export default function ProjectCaseStudy() {
  const { slug } = useParams()
  const project = Object.hasOwn(CASE_STUDIES, slug) ? CASE_STUDIES[slug] : null
  return project ? <CaseStudy key={slug} project={project} /> : <Navigate to="/work" replace />
}
