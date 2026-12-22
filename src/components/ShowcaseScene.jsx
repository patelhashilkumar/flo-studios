import { MOTION_REELS } from '../data/motionReels'
import { sketchLine, sketchRect } from '../utils/sketchPath'

const BARS = [46, 70, 58, 92, 78, 112, 96]
const ROWS = [
  { name: 'Studio A', color: '#ffb547' },
  { name: 'Rooftop', color: '#7cc6a4' },
  { name: 'Workshop', color: '#f2845c' },
]

function Cross({ x, y, w, h }) {
  return <path d={sketchRect(x, y, w, h) + sketchLine(x, y, x + w, y + h) + sketchLine(x + w, y, x, y + h)} />
}

/* Wireframe and finished app share the same coordinates, so the wipe lines up */
function DevSketch() {
  return (
    <g className="showcase-pencil">
      <path className="is-heavy" d={sketchRect(34, 34, 440, 316)} />
      <path d={sketchLine(118, 34, 118, 350)} />
      <circle cx="76" cy="70" r="14" />
      {[112, 142, 172, 202].map((y) => <path key={y} d={sketchLine(54, y, 98, y)} />)}
      <path className="is-heavy" d={sketchLine(142, 70, 286, 70)} />
      <path d={sketchLine(142, 92, 238, 92)} />
      <path d={sketchRect(142, 116, 308, 142)} />
      {BARS.map((h, i) => <path key={i} d={sketchRect(162 + i * 40, 244 - h, 24, h)} />)}
      {[0, 1, 2].map((i) => <Cross key={i} x={142 + i * 106} y={276} w={96} h={54} />)}
      <rect className="showcase-paper" x="444" y="96" width="156" height="280" rx="24" />
      <path className="is-heavy" d={sketchRect(444, 96, 156, 280)} />
      <Cross x={460} y={132} w={124} h={84} />
      <path d={sketchLine(460, 236, 552, 236) + sketchLine(460, 254, 524, 254)} />
      <path d={sketchRect(460, 274, 56, 34) + sketchRect(528, 274, 56, 34)} />
      <path className="is-heavy" d={sketchRect(460, 326, 124, 32)} />
      <path d={sketchLine(498, 342, 546, 342)} />
    </g>
  )
}

function DevProduct() {
  return (
    <>
      <rect width="640" height="400" fill="#1d4b3c" />
      <circle cx="560" cy="40" r="190" fill="#256150" />
      <rect x="34" y="34" width="440" height="316" rx="14" fill="#fff" />
      <path d="M48 34h70v316H48a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14z" fill="#eef5f1" />
      <circle cx="76" cy="70" r="14" fill="#1d4b3c" />
      <path d="M70 70l5 5 8-9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="48" y="101" width="56" height="22" rx="7" fill="#1d4b3c" />
      {[112, 142, 172, 202].map((y, i) => (
        <rect key={y} x="58" y={y - 3} width={36 - (i % 2) * 8} height="6" rx="3" fill={i ? '#a9c4b8' : '#fff'} />
      ))}
      <text x="142" y="78" className="showcase-type" fontSize="22" fill="#10231c">Bookings</text>
      <text x="142" y="98" className="showcase-type is-light" fontSize="12.5" fill="#5d7068">This week, all spaces</text>
      <rect x="142" y="116" width="308" height="142" rx="12" fill="#f5f8f6" />
      {BARS.map((h, i) => (
        <rect key={i} x={162 + i * 40} y={244 - h} width="24" height={h} rx="6" fill={i === 5 ? '#ffb547' : '#7cc6a4'} />
      ))}
      {ROWS.map((row, i) => (
        <g key={row.name}>
          <rect x={142 + i * 106} y="276" width="96" height="54" rx="10" fill={row.color} />
          <text x={152 + i * 106} y="319" className="showcase-type" fontSize="13" fill="#10231c">{row.name}</text>
        </g>
      ))}

      <rect x="440" y="92" width="164" height="288" rx="28" fill="#0d1a15" />
      <rect x="446" y="98" width="152" height="276" rx="22" fill="#fff" />
      <rect x="500" y="106" width="44" height="10" rx="5" fill="#0d1a15" />
      <rect x="460" y="132" width="124" height="84" rx="12" fill="#ffb547" />
      <path d="M460 204c22-34 40-34 58-12 14-26 40-32 66-4v16a12 12 0 0 1-12 12H472a12 12 0 0 1-12-12z" fill="#f2845c" />
      <circle cx="560" cy="154" r="10" fill="#fff" />
      <text x="460" y="242" className="showcase-type" fontSize="17" fill="#10231c">Rooftop</text>
      <text x="460" y="259" className="showcase-type is-light" fontSize="12" fill="#5d7068">Seats 24 guests</text>
      <rect x="460" y="274" width="56" height="34" rx="9" fill="#1d4b3c" />
      <text x="488" y="296" textAnchor="middle" className="showcase-type" fontSize="13" fill="#fff">10:00</text>
      <rect x="528" y="274" width="56" height="34" rx="9" fill="#eef5f1" />
      <text x="556" y="296" textAnchor="middle" className="showcase-type" fontSize="13" fill="#10231c">14:00</text>
      <rect x="460" y="326" width="124" height="32" rx="16" fill="#1d4b3c" />
      <text x="522" y="347" textAnchor="middle" className="showcase-type" fontSize="13.5" fill="#fff">Book space</text>
    </>
  )
}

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

export default function ShowcaseScene({ isDev }) {
  const Before = isDev ? DevSketch : CreatorSketch
  const After = isDev ? DevProduct : CreatorFinal
  return (
    <>
      <svg className="showcase-card__layer" viewBox="0 0 640 400" aria-hidden="true" focusable="false"><Before /></svg>
      <svg className="showcase-card__layer showcase-card__layer--after" viewBox="0 0 640 400" aria-hidden="true" focusable="false"><After /></svg>
    </>
  )
}
