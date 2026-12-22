import { SITE_URL } from '../data/site'
import { pageFade } from '../utils/pageTransitions'
import * as m from 'framer-motion/m'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import { PAGE_SEO } from '../data/seo'
import BlogCardArt from '../components/BlogCardArt'
import { BLOG_SUMMARIES as blogs } from '../data/blogSummaries'


export default function LatestPage() {
  return (
    <m.main
      className="latest-page"
      variants={pageFade}
      initial="initial"
      animate="animate"
      exit="exit"
     
    >
      <SEO
        {...PAGE_SEO['/latest']}
        canonicalUrl={`${SITE_URL}/latest`}
        breadcrumbs={[
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Latest', url: `${SITE_URL}/latest` },
        ]}
      />

      {/* Giant Edge-to-Edge Brand Wordmark (matching Instrument.com /latest/) */}
      <div className="latest-page__wordmark-wrap">
        <Link to="/" className="latest-page__wordmark-link" aria-label="Flo Studios Home">
          <span className="sr-only">FLO STUDIOS</span>
          <span className="latest-page__wordmark" aria-hidden="true">FLO STUDIOS</span>
        </Link>
      </div>

      <section className="latest-page__hero">
        <div className="container">

          <h1
            className="latest-page__title"
            aria-label="Breaking news, insights, and articles."
          >
            {'Breaking news, insights, and articles.'.split(' ').map((w, i) => (
              <span key={i} className="latest-page__hero-word rise-in" style={{ '--i': i }}>
                {w}
              </span>
            ))}
          </h1>
        </div>
      </section>

      <section className="latest-page__grid-section">
        <div className="container">
          <h2 className="sr-only">Articles & Studio Dispatches</h2>
          <div className="latest-page__grid">
            {blogs.map((item, i) => (
              <Link
                to={`/latest/${item.slug}`}
                className="latest-page__card rise-in"
                style={{ '--i': i }}
                key={item.id || item.slug}
              >
                <div className="latest-page__card-tile">
                  <BlogCardArt slug={item.slug} />
                  <div className="latest-page__card-tile-bottom">
                    <span className="latest-page__card-category">{item.cardCategory || item.category}</span>
                  </div>
                </div>

                <div className="latest-page__card-meta">
                  <span className="latest-page__card-type">{item.type}</span>
                  <span className="latest-page__card-bullet">•</span>
                  <span className="latest-page__card-time">{item.readTime}</span>
                </div>

                <h3 className="latest-page__card-title">{item.cardTitle || item.displayTitle || item.title}</h3>
                <p className="latest-page__card-excerpt">{item.cardExcerpt || item.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </m.main>
  )
}
