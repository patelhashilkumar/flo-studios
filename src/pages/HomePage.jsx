import { SITE_URL } from '../data/site'
import { Suspense } from 'react'
import * as m from 'framer-motion/m'
import SEO from '../components/SEO'
import { PAGE_SEO } from '../data/seo'
import Hero from '../components/Hero'
import WorkSection from '../components/WorkSection'
import { lazyWithRetry } from '../utils/lazyWithRetry'

// Fetched right after the first screens, so the opening of the site never waits for them
const HomeServicesSpotlight = lazyWithRetry(() => import('../components/HomeServicesSpotlight'))
const CapabilitiesSection = lazyWithRetry(() => import('../components/CapabilitiesSection'))
const WorkflowSection = lazyWithRetry(() => import('../WorkflowSection'))
const PurposeSection = lazyWithRetry(() => import('../components/PurposeSection'))
const NewsSection = lazyWithRetry(() => import('../components/NewsSection'))

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

export default function HomePage() {
  return (
    <m.main variants={pageVariants} initial="initial" animate="animate">
      <SEO
        {...PAGE_SEO['/']}
        canonicalUrl={`${SITE_URL}/`}
      />
      <Hero />
      <WorkSection />
      {/* They arrive together, and the tall space keeps the footer out of sight, so nothing on screen can jump */}
      <Suspense fallback={<div style={{ minHeight: '800vh' }} aria-hidden="true" />}>
        <HomeServicesSpotlight />
        <CapabilitiesSection />
        <WorkflowSection />
        <PurposeSection />
        <NewsSection />
      </Suspense>
    </m.main>
  )
}
