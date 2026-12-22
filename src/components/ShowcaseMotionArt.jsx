import { lazy, Suspense } from 'react'

const DivisionStack = lazy(() => import('./DivisionStack'))

export default function ShowcaseMotionArt({ division = 'development' }) {
  return (
    <Suspense fallback={<div className="home-spotlight__showcase-placeholder" />}>
      <DivisionStack division={division} />
    </Suspense>
  )
}
