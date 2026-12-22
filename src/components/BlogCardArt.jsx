import { lazy, Suspense, useId } from 'react'
import { useArtworkVisibility } from './useArtworkVisibility'
import './BlogCardArt.css'

const BlogScene = lazy(() => import('./BlogScene'))

export default function BlogCardArt({ slug, light = false }) {
  const { ref, inView, onScreen } = useArtworkVisibility(0.3, '120px')
  const uid = useId().replace(/:/g, '')

  return (
    <svg
      ref={ref}
      className={`blog-card-art${light ? ' blog-card-art--light' : ''}${inView ? ' is-in' : ''}${onScreen ? '' : ' is-paused'}`}
      viewBox="0 0 200 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {(onScreen || inView) && (
        <Suspense fallback={null}><BlogScene slug={slug} uid={uid} /></Suspense>
      )}
    </svg>
  )
}
