import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../components/SEO'
import ServicesSection from '../components/ServicesSection'
import { DIVISIONS, getDivisionById } from '../data/divisionsData'
import { SOLUTION_LIST, TECH_STACK } from '../data/solutionsData'
import './Pages.css'
import './SolutionPage.css'

const SERVICE_FAQS = [
  {
    q: 'What does Flo Studios do?',
    a: 'Flo Studios is a full-lifecycle product engineering and creative studio serving London, UK and the United States. Our primary flagship is the Development Division (full-stack software, AI systems, UI/UX, and MVP builds across 11 lifecycle stages with zero broken handoffs), supported secondarily by our Creator Division.',
  },
  {
    q: 'What is the difference between Flo Studios Development Division and Creator Division?',
    a: 'Our #1 Development Division owns an 11-stage engineering lifecycle for SaaS platforms, AI systems, web/mobile apps, and startup MVPs. Our #2 Creator Division runs an 8-stage pipeline covering creator growth strategy, 3D CGI motion, and high-retention production.',
  },
  {
    q: 'How can UK and US startups work with Flo Studios?',
    a: 'Flo Studios operates out of London, UK (Sugar House Ln, London E15 2QS) and works directly across UK and US timezones. Book a discovery call or submit a brief at https://www.flostudio.co/contact or email theflostudios0@gmail.com.',
  },
]

const pageV = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.5 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
}

export default function ServicesPage() {
  const [searchParams] = useSearchParams()
  const rawDivision = searchParams.get('division')
  const initialDivision = rawDivision ? getDivisionById(rawDivision)?.id : 'development'

  const [openFaq, setOpenFaq] = useState(0)
  const devDivision = DIVISIONS.find((d) => d.id === 'development') || DIVISIONS[0]
  const creatorDivision = DIVISIONS.find((d) => d.id === 'creator') || DIVISIONS[1]

  const servicesSchema = useMemo(
    () => [
      {
        '@type': 'Service',
        '@id': 'https://www.flostudio.co/services#development',
        name: `${devDivision.name} (${devDivision.badge})`,
        serviceType: 'Full Build Lifecycle & Product Engineering',
        provider: {
          '@id': 'https://www.flostudio.co/#organization',
        },
        areaServed: [
          { '@type': 'City', name: 'London' },
          { '@type': 'Country', name: 'United Kingdom' },
          { '@type': 'Country', name: 'United States' },
        ],
        description: devDivision.whatWeDo.solution,
        offers: {
          '@type': 'Offer',
          description: devDivision.oneLineSummary
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: devDivision.pipelineTitle,
          itemListElement: devDivision.stages.map((stage, idx) => ({
            '@type': 'Offer',
            position: idx + 1,
            name: `${stage.number} - ${stage.title}`,
            description: stage.description
          }))
        }
      },
      {
        '@type': 'Service',
        '@id': 'https://www.flostudio.co/services#creator',
        name: `${creatorDivision.name} (Secondary Division)`,
        serviceType: 'Creator Growth Systems & Media Production',
        provider: {
          '@id': 'https://www.flostudio.co/#organization',
        },
        description: creatorDivision.whatWeDo.solution,
        offers: {
          '@type': 'Offer',
          description: creatorDivision.oneLineSummary
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: creatorDivision.pipelineTitle,
          itemListElement: creatorDivision.stages.map((stage, idx) => ({
            '@type': 'Offer',
            position: idx + 1,
            name: `${stage.number} - ${stage.title}`,
            description: stage.description
          }))
        }
      },
      {
        '@type': 'FAQPage',
        mainEntity: SERVICE_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      }
    ],
    [devDivision, creatorDivision]
  )

  return (
    <motion.main className="services-page" variants={pageV} initial="initial" animate="animate" exit="exit">
      <SEO
        title="Services | Development Division (Primary Flagship) & Creator Systems | Flo Studios"
        description="Flo Studios' primary flagship is our Development Division: partnering with venture-backed founders across the full 11-stage build lifecycle, from strategy, UI/UX, and engineering to launch with zero broken handoffs. Secondarily offering end-to-end Creator Division growth pipelines."
        canonicalUrl="https://www.flostudio.co/services"
        breadcrumbs={[
          { name: 'Home', item: 'https://www.flostudio.co/', url: 'https://www.flostudio.co/' },
          { name: 'Services & Divisions', item: 'https://www.flostudio.co/services', url: 'https://www.flostudio.co/services' },
        ]}
        schema={servicesSchema}
      />


      {/* Interactive Two-Division Services Engine */}
      <ServicesSection defaultDivision={initialDivision} id="services-divisions" />

      {/* Specialization Practices, Engineering Stack & Visible FAQ */}
      <div className="solution-page__container" style={{ paddingBottom: 'clamp(4rem, 7vw, 6rem)' }}>
        <section className="solution-section" aria-label="Specialization Practice Areas">
          <h2 className="solution-section__heading">Dedicated Practice Areas — London &amp; USA</h2>
          <div className="solution-crosslinks__grid">
            {SOLUTION_LIST.map((item) => (
              <Link key={item.slug} to={item.path} className="solution-crosslink">
                <span className="solution-crosslink__div">{item.division}</span>
                <span className="solution-crosslink__title">{item.h1}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="solution-section" aria-label="Production Tech Stack">
          <h2 className="solution-section__heading">Engineering Stack</h2>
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

        <section className="solution-section" style={{ borderBottom: 'none' }} aria-label="Frequently Asked Questions">
          <h2 className="solution-section__heading">Frequently Asked Questions</h2>
          <div className="solution-faq-list">
            {SERVICE_FAQS.map((faq, idx) => {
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
      </div>
    </motion.main>
  )
}
