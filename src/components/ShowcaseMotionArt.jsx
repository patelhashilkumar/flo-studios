import { lazy, Suspense } from 'react'
import { useArtworkVisibility } from './useArtworkVisibility'
import './BlogCardArt.css'
import './ShowcaseMotionArt.css'

const ShowcaseScene = lazy(() => import('./ShowcaseScene'))

export default function ShowcaseMotionArt({ division = 'development' }) {
  const isDev = division === 'development'
  const { ref, inView, onScreen } = useArtworkVisibility(0.2, '100px')

  return (
    <div className="showcase-motion-card">
      <div className="showcase-motion-card__top">
        <div className="showcase-motion-card__dots">
          <span className="sc-dot" />
          <span className="sc-dot" />
          <span className="sc-dot" />
          <span className="showcase-motion-card__route">
            {isDev ? 'https://www.flostudio.co/platform' : 'https://www.flostudio.co/studio'}
          </span>
        </div>
        <span className={`showcase-motion-card__badge ${isDev ? 'showcase-motion-card__badge--dev' : 'showcase-motion-card__badge--creator'}`}>
          {isDev ? 'STAGE 01 → 11' : 'REC ● 60FPS'}
        </span>
      </div>

      <div className="showcase-motion-card__canvas">
        <svg
          ref={ref}
          className={`blog-card-art showcase-motion-card__svg${inView ? ' is-in' : ''}${onScreen ? '' : ' is-paused'}`}
          viewBox="0 0 200 120"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          {(onScreen || inView) && (
            <Suspense fallback={null}><ShowcaseScene isDev={isDev} /></Suspense>
          )}
        </svg>
      </div>

      <div className="showcase-motion-card__bottom">
        <span className="showcase-motion-card__cmd">
          {isDev ? '$ flo deploy --production --zero-downtime' : '$ flo render --export 4k-master-v1'}
        </span>
        <div className="showcase-motion-card__metrics">
          <span className="showcase-motion-card__metric-tag">
            {isDev ? '+148% Conversion' : '+86% Retention'}
          </span>
          <span className={`showcase-motion-card__metric-tag ${isDev ? 'showcase-motion-card__metric-tag--dev' : 'showcase-motion-card__metric-tag--creator'}`}>
            {isDev ? '18ms Latency' : 'Multi-Platform'}
          </span>
        </div>
      </div>
    </div>
  )
}
