import { motion } from 'framer-motion'
import SEO from '../components/SEO'
import Hero from '../components/Hero'
import WorkSection from '../components/WorkSection'
import HomeServicesSpotlight from '../components/HomeServicesSpotlight'
import CapabilitiesSection from '../components/CapabilitiesSection'
import JourneySection from '../components/JourneySection'
import PurposeSection from '../components/PurposeSection'
import NewsSection from '../components/NewsSection'

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.3 } },
}

export default function HomePage() {
  return (
    <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <SEO
        title="Flo Studios — Product Engineering, AI & MVP Studio | London & USA"
        description="Flo Studios is a full-lifecycle product engineering and creative studio serving London, UK and the United States. Primary flagship: 1. Development Division (full-stack software, AI systems, UI/UX, MVP-to-scale with zero broken handoffs). Secondary: 2. Creator Division."
        canonicalUrl="https://www.flostudio.co/"
      />
      <Hero />
      <WorkSection />
      <HomeServicesSpotlight />
      <CapabilitiesSection />
      <JourneySection />
      <PurposeSection />
      <NewsSection />
    </motion.main>
  )
}
