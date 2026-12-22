import { MOTION_REELS } from '../data/motionReels'
import { sketchLine, sketchRect } from '../utils/sketchPath'

/* Storyboard frames become the same video in three finished formats */
function CreatorSketch() {
  return (
    <g className="showcase-pencil">
      <path className="is-heavy" d={sketchRect(34, 40, 356, 200)} />
      <path d={sketchLine(100, 140, 268, 140) + sketchLine(120, 160, 236, 160)} />
      <circle cx="304" cy="148" r="26" />
      <path d={sketchLine(292, 148, 301, 158) + sketchLine(301, 158, 318, 138)} />
      <path d={sketchLine(34, 90, 96, 140) + sketchLine(96, 140, 34, 200)} />
      <path className="is-heavy" d={sketchRect(420, 40, 186, 320)} />
      <path d={sketchRect(454, 110, 118, 250) + sketchLine(494, 124, 532, 124)} />
      <circle cx="480" cy="156" r="13" />
      <path d={sketchLine(502, 150, 554, 150) + sketchLine(502, 162, 540, 162) + sketchRect(466, 190, 94, 88)} />
      <path className="is-heavy" d={sketchRect(34, 264, 96, 96)} />
      <circle cx="82" cy="308" r="18" />
      <path d={sketchLine(60, 342, 104, 342)} />
      {/* Cut list */}
      <path d={sketchLine(154, 284, 390, 284) + sketchLine(154, 312, 390, 312) + sketchLine(154, 340, 390, 340)} />
      <path d={sketchRect(166, 274, 72, 20) + sketchRect(250, 274, 118, 20) + sketchRect(190, 302, 140, 20) + sketchRect(166, 330, 200, 20)} />
    </g>
  )
}

function CreatorFinal() {
  return (
    <>
      <rect width="640" height="400" fill="#2b2350" />
      <circle cx="90" cy="380" r="200" fill="#3a2f6b" />
      <svg x="34" y="40" width="356" height="200" viewBox="0 0 356 200">
        <image href={MOTION_REELS.blitzit.poster} width="356" height="200" preserveAspectRatio="xMidYMid slice" />
      </svg>
      <svg x="420" y="40" width="186" height="320" viewBox="0 0 186 320">
        <image href={MOTION_REELS.sv.poster} width="186" height="320" preserveAspectRatio="xMidYMid slice" />
      </svg>
      <svg x="34" y="264" width="96" height="96" viewBox="0 0 96 96">
        <image href={MOTION_REELS.apple.poster} width="96" height="96" preserveAspectRatio="xMidYMid slice" />
      </svg>
      <g>
        <rect x="166" y="274" width="72" height="20" rx="5" fill="#5fd3b5" />
        <rect x="250" y="274" width="118" height="20" rx="5" fill="#a5d98a" />
        <rect x="190" y="302" width="140" height="20" rx="5" fill="#ffca3a" />
        <rect x="166" y="330" width="200" height="20" rx="5" fill="#ff7d6b" />
        <path d="M176 340h180" stroke="#2b2350" strokeWidth="10" strokeDasharray="2 5" opacity=".45" />
      </g>
    </>
  )
}

export default function ShowcaseScene() {
  return (
    <>
      <svg className="showcase-card__layer" viewBox="0 0 640 400" aria-hidden="true" focusable="false"><CreatorSketch /></svg>
      <svg className="showcase-card__layer showcase-card__layer--after" viewBox="0 0 640 400" aria-hidden="true" focusable="false"><CreatorFinal /></svg>
    </>
  )
}
