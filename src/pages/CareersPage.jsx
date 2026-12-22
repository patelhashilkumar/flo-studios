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
  const [jobs, setJobs] = useState(getPublicJobs)
  const [activeJobId, setActiveJobId] = useState(jobs[0]?.id)
  const activeJob = jobs.find((job) => job.id === activeJobId) || jobs[0]

  useEffect(() => {
    loadPublicJobs().then(setJobs)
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
        {activeJob ? (
          <>
            {/* ── Top Bar: Role Switcher (when multiple roles exist) ── */}
            {jobs.length > 1 && (
              <div className="careers-top-bar">
                <div className="careers-role-nav" role="tablist" aria-label="Open Positions">
                  {jobs.map((job, index) => {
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
                        <span className="careers-role-tab__index">{String(index + 1).padStart(2, '0')}</span>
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
              <h1 key={activeJob.id} className="careers-header__title rise-in" style={{ '--rise': '12px', '--rise-time': '0.45s' }} aria-label={`Careers at Flo Studios: ${activeJob.title}`}>
                <span className="sr-only">Careers at Flo Studios | </span>
                {activeJob.title}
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
          </>
        ) : (
          <header className="careers-header">
            <h1 className="careers-header__title">No open roles right now</h1>
            <div className="careers-editorial__prose">
              <p>We are not hiring at the moment. New roles will be listed on this page.</p>
            </div>
          </header>
        )}
      </div>
    </m.main>
  )
}
