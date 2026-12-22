import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SEO from '../components/SEO'
import { solutionSeo } from '../data/seo'
import { SOLUTIONS, SOLUTION_LIST, TECH_STACK } from '../data/solutionsData'
import { CASE_STUDIES } from '../data/caseStudiesData'
import './SolutionPage.css'

const pageV = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.25 } },
}

export default function SolutionPage({ slug }) {
  const data = SOLUTIONS[slug] || SOLUTIONS['digital-product-development']
  const [openFaq, setOpenFaq] = useState(0)

  const relatedStudies = useMemo(
    () => (data.caseStudySlugs || []).map((s) => CASE_STUDIES[s]).filter(Boolean),
    [data.caseStudySlugs]
  )

  const routeSchema = useMemo(
    () => [
      {
        '@type': 'Service',
        '@id': `https://www.flostudio.co${data.path}#service`,
        name: data.h1,
        serviceType: data.division,
        provider: { '@id': 'https://www.flostudio.co/#organization' },
        areaServed: [
          { '@type': 'City', name: 'London' },
          { '@type': 'Country', name: 'United Kingdom' },
          { '@type': 'Country', name: 'United States' },
        ],
        description: data.description,
      },
      ...(data.faqs && data.faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: data.faqs.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
              })),
            },
          ]
        : []),
    ],
    [data]
  )

  return (
    <motion.main className="solution-page" variants={pageV} initial="initial" animate="animate" exit="exit">
      <SEO
        {...solutionSeo(data)}
        canonicalUrl={`https://www.flostudio.co${data.path}`}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Services', url: '/services' },
          { name: data.h1, url: data.path },
        ]}
        schema={routeSchema}
      />

      <div className="solution-page__container">
        <header className="solution-hero">
          <span className="solution-hero__eyebrow">{data.division}</span>
          <h1 className="solution-hero__title">{data.h1}</h1>
          <p className="solution-hero__lead">{data.lead}</p>

          <div className="solution-hero__actions">
            <Link to="/contact" className="solution-btn solution-btn--primary">
              Start a Project &rarr;
            </Link>
            <Link to="/services" className="solution-btn solution-btn--ghost">
              Explore Full Lifecycle
            </Link>
          </div>

          <div className="solution-stats">
            {data.highlights.map((item) => (
              <div key={item.label} className="solution-stat">
                <span className="solution-stat__val">{item.value}</span>
                <span className="solution-stat__lbl">{item.label}</span>
              </div>
            ))}
          </div>
        </header>

        <section className="solution-section" aria-label="Core Capabilities">
          <h2 className="solution-section__heading">What Flo Studios Delivers</h2>
          <div className="solution-grid">
            {data.capabilities.map((cap, idx) => (
              <article key={cap.title} className="solution-card">
                <span className="solution-card__num">{String(idx + 1).padStart(2, '0')}</span>
                <h3 className="solution-card__title">{cap.title}</h3>
                <p className="solution-card__desc">{cap.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="solution-section" aria-label="Engineering Stack">
          <h2 className="solution-section__heading">Production Stack &amp; Architecture</h2>
          <div className="solution-stack-grid">
            {TECH_STACK.map((group) => (
              <div key={group.group} className="solution-stack-col">
                <h3 className="solution-stack-col__title">{group.group}</h3>
                <div className="solution-stack-tags">
                  {group.items.map((tech) => (
                    <span key={tech} className="solution-stack-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {relatedStudies.length > 0 && (
          <section className="solution-section" aria-label="Related Case Studies">
            <div className="solution-section__top">
              <h2 className="solution-section__heading">Selected Case Studies</h2>
              <Link to="/work" className="solution-inline-link">
                View All Work &rarr;
              </Link>
            </div>
            <div className="solution-studies">
              {relatedStudies.map((cs) => (
                <Link key={cs.slug} to={`/work/${cs.slug}`} className="solution-study-card">
                  <span className="solution-study-card__meta">{cs.discipline}</span>
                  <h3 className="solution-study-card__title">{cs.title}</h3>
                  <p className="solution-study-card__desc">{cs.leadQuote || cs.leadText}</p>
                  <span className="solution-study-card__cta">Read Case Study &rarr;</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {data.faqs && data.faqs.length > 0 && (
          <section className="solution-section" aria-label="Frequently Asked Questions">
            <h2 className="solution-section__heading">Frequently Asked Questions</h2>
            <div className="solution-faq-list">
              {data.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div key={faq.q} className="solution-faq-item">
                    <button
                      type="button"
                      className="solution-faq-q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{faq.q}</span>
                      <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && <p className="solution-faq-a">{faq.a}</p>}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        <nav className="solution-crosslinks" aria-label="All Flo Studios Practice Areas">
          <h2 className="solution-section__heading">Explore Specialization &amp; Region Pages</h2>
          <div className="solution-crosslinks__grid">
            {SOLUTION_LIST.map((item) => (
              <Link
                key={item.slug}
                to={item.path}
                className={`solution-crosslink ${item.slug === data.slug ? 'is-current' : ''}`}
              >
                <span className="solution-crosslink__div">{item.division}</span>
                <span className="solution-crosslink__title">{item.h1}</span>
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </motion.main>
  )
}
