import { Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, LazyMotion, domAnimation } from 'framer-motion'
import { Analytics } from '@vercel/analytics/react'
import FocusLensNavbar from './components/FocusLensNavbar'
import Footer from './components/Footer'
import SmoothScroll from './components/SmoothScroll'
import ScrollToTop from './components/ScrollToTop'
import ErrorBoundary from './components/ErrorBoundary'
import { HomePage } from './pages/homePageLoader'
import { lazyWithRetry } from './utils/lazyWithRetry'
import './pages/Pages.css'

const WorkPage = lazyWithRetry(() => import('./pages/WorkPage'))
const AboutPage = lazyWithRetry(() => import('./pages/AboutPage'))
const AbstructCaseStudy = lazyWithRetry(() => import('./pages/AbstructCaseStudy'))
const ProjectCaseStudy = lazyWithRetry(() => import('./pages/ProjectCaseStudy'))
const ServicesPage = lazyWithRetry(() => import('./pages/ServicesPage'))
const LatestPage = lazyWithRetry(() => import('./pages/LatestPage'))
const ArticlePage = lazyWithRetry(() => import('./pages/ArticlePage'))
const ContactPage = lazyWithRetry(() => import('./pages/ContactPage'))
const CareersPage = lazyWithRetry(() => import('./pages/CareersPage'))
const AdminPage = lazyWithRetry(() => import('./pages/AdminPage'))
const PrivacyPage = lazyWithRetry(() => import('./pages/PrivacyPage'))
const TermsPage = lazyWithRetry(() => import('./pages/TermsPage'))
const SolutionPage = lazyWithRetry(() => import('./pages/SolutionPage'))
const NotFoundPage = lazyWithRetry(() => import('./pages/NotFoundPage'))

function RouteFallback() {
  return (
    // Full height, so the footer stays off screen and nothing jumps when the page arrives
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '24px', height: '24px', border: '2px solid rgba(0,0,0,0.08)', borderTopColor: '#000000', borderRadius: '50%', animation: 'flo-spin 0.6s linear infinite' }} />
      <style>{`@keyframes flo-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

export default function App() {
  const location = useLocation()

  return (
    <ErrorBoundary>
      {/* The slim half of framer-motion. "strict" fails loudly if someone imports the full one */}
      <LazyMotion features={domAnimation} strict>
      <SmoothScroll>
        <ScrollToTop />
        <FocusLensNavbar />
        <AnimatePresence mode="wait">
          <Suspense fallback={<RouteFallback />}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/work" element={<WorkPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/work/abstruct" element={<AbstructCaseStudy />} />
              <Route path="/work/:slug" element={<ProjectCaseStudy />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/digital-product-development" element={<SolutionPage slug="digital-product-development" />} />
              <Route path="/ai-development" element={<SolutionPage slug="ai-development" />} />
              <Route path="/mvp-development" element={<SolutionPage slug="mvp-development" />} />
              <Route path="/london" element={<SolutionPage slug="london" />} />
              <Route path="/usa" element={<SolutionPage slug="usa" />} />
              <Route path="/creator-systems" element={<SolutionPage slug="creator-systems" />} />
              <Route path="/latest" element={<LatestPage />} />
              <Route path="/latest/:slug" element={<ArticlePage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/terms-of-use" element={<Navigate to="/terms" replace />} />

              {/* Common Alias Redirects */}
              <Route path="/career" element={<Navigate to="/careers" replace />} />
              <Route path="/jobs" element={<Navigate to="/careers" replace />} />
              <Route path="/job" element={<Navigate to="/careers" replace />} />
              <Route path="/apply" element={<Navigate to="/careers" replace />} />
              <Route path="/projects" element={<Navigate to="/work" replace />} />
              <Route path="/case-studies" element={<Navigate to="/work" replace />} />
              <Route path="/service" element={<Navigate to="/services" replace />} />
              <Route path="/news" element={<Navigate to="/latest" replace />} />
              <Route path="/blog" element={<Navigate to="/latest" replace />} />
              <Route path="/articles" element={<Navigate to="/latest" replace />} />
              <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
              <Route path="/lander" element={<Navigate to="/" replace />} />
              <Route path="/landing" element={<Navigate to="/" replace />} />

              {/* 404 Catch-All Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AnimatePresence>
        {location.pathname !== '/admin' && <Footer />}
      </SmoothScroll>
      </LazyMotion>
      {import.meta.env.PROD && location.pathname !== '/admin' && <Analytics />}
    </ErrorBoundary>
  )
}