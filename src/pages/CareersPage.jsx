import { SITE_URL } from '../data/site'
import { pageFade } from '../utils/pageTransitions'
import { useState, useEffect } from 'react'
import * as m from 'framer-motion/m'
import { getPublicJobs, loadPublicJobs } from '../services/jobsFeed'
import ApplicationForm from './careers/ApplicationForm'
import JobDescription from './careers/JobDescription'
import SEO from '../components/SEO'
import { PAGE_SEO } from '../data/seo'
import './CareersPage.css'

export default function CareersPage() {
  const [allJobs, setAllJobs] = useState(() => getPublicJobs())

  // Filter to active jobs only (fallback to all if none marked active)
  const safeAllJobs = Array.isArray(allJobs) && allJobs.length > 0 ? allJobs : getPublicJobs()
  const activeJobs = safeAllJobs.filter((j) => j?.status === 'active')
  const availableJobs = activeJobs.length > 0 ? activeJobs : safeAllJobs

  const [activeJobId, setActiveJobId] = useState(() => availableJobs[0]?.id || 'sdr')

  // Find currently active job or fallback to first
  const activeJob = availableJobs.find((j) => j?.id === activeJobId) || availableJobs[0] || {}

  // Load latest cloud job postings if Supabase is connected
  useEffect(() => {
    loadPublicJobs().then((cloudJobs) => {
      if (Array.isArray(cloudJobs) && cloudJobs.length > 0) {
        setAllJobs(cloudJobs)
      }
    })
  }, [])

  const handleApplyScroll = (e) => {
    e.preventDefault()
    const formElement = document.getElementById('application-form')
    if (formElement) {
      if (window.__lenis) {
        window.__lenis.scrollTo(formElement, { offset: -70 })
      } else {
        formElement.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <m.main
      className="careers-page"
      variants={pageFade}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <SEO
        {...PAGE_SEO['/careers']}
        canonicalUrl={`${SITE_URL}/careers`}
        breadcrumbs={[
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Careers', url: `${SITE_URL}/careers` },
        ]}
      />

      <div className="container careers-container">
        {/* ── Top Bar: Role Switcher (when multiple roles exist) ── */}
        {availableJobs.length > 1 && (
          <div className="careers-top-bar">
            <div className="careers-role-nav" role="tablist" aria-label="Open Positions">
              {availableJobs.map((job) => {
                const isActive = job.id === activeJob.id
                return (
                  <button
                    key={job.id}
                    type="button"
                    role="tab"
                    id={`tab-${job.id}`}
                    aria-selected={isActive}
                    className={`careers-role-tab ${isActive ? 'careers-role-tab--active' : ''}`}
                    onClick={() => setActiveJobId(job.id)}
                  >
                    <span className="careers-role-tab__index">{job.tabNumber}</span>
                    <span className="careers-role-tab__label">{job.tabLabel || job.title}</span>
                    <span className="careers-role-tab__badge">
                      {isActive ? 'Active Opening' : 'Select Role'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Header ── */}
        <header className="careers-header">
          <h1 key={activeJob.id} className="careers-header__title rise-in" style={{ '--rise': '12px', '--rise-time': '0.45s' }} aria-label={`Careers at Flo Studios: ${activeJob.title || 'Career Opening'}`}>
            <span className="sr-only">Careers at Flo Studios | </span>
            {activeJob.title || 'Career Opening'}
          </h1>

          <div className="careers-meta-badges">
            {(activeJob.badges || []).map((badge, idx) => (
              <span key={idx} className="careers-meta-badge">
                {badge}
              </span>
            ))}
          </div>

          <a href="#application-form" onClick={handleApplyScroll} className="careers-header__cta">
            Apply for this role →
          </a>
        </header>

        {/* ── Full-Width Editorial Body ── */}
        <JobDescription job={activeJob} />

        {/* ── 3. Application Form ── */}
        <ApplicationForm job={activeJob} roleId={activeJobId} />
      </div>
    </m.main>
  )
}
