import { useRef } from 'react'
import { Closing, Facts, Features, Palette, Principles, Shot, Statement } from './kit.jsx'
import { ease, span, useScrub } from './scroll.js'
import './PeakClub.css'

// The two peaks of the Peak Club mark, at mountain size
const PEAKS = ['M-260 1000L1180 60V1000Z', 'M1216 1000L1650 420V1000Z']
const TRACK = 'M1140 128C1050 220 1180 285 1085 365S800 420 890 540S1070 640 860 700S400 700 500 810S690 900 400 1010'
const CALLS = [['Drop in', 0.36], ['Carve', 0.56], ['Land it', 0.76]]

/** The logo grows until it is the mountain, then a rider draws a line down its face. */
function Descent() {
  const view = useRef(null)
  const mountain = useRef(null)
  const track = useRef(null)
  const rider = useRef(null)
  const calls = useRef(null)
  const length = useRef(0)
  const section = useScrub((p) => {
    const near = ease(span(p, 0.02, 0.34))
    const size = 0.2 + near * 0.8
    mountain.current.setAttribute('transform', `translate(${800 * (1 - size)} ${560 * (1 - size)}) scale(${size})`)
    length.current ||= track.current.getTotalLength()
    const ride = ease(span(p, 0.34, 0.97))
    track.current.style.strokeDashoffset = 1 - ride
    const at = length.current * ride
    const here = track.current.getPointAtLength(at)
    const ahead = track.current.getPointAtLength(Math.min(length.current, at + 4))
    const angle = (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI
    rider.current.setAttribute('transform', `translate(${here.x} ${here.y}) rotate(${ride >= 1 ? 120 : angle})`)
    // On narrow screens the camera follows the rider instead of cropping them out
    const { clientWidth: w, clientHeight: h } = view.current.parentElement
    const wide = Math.min(1600, (1000 * w) / h)
    const middle = 800 + (here.x - 800) * near * (1 - wide / 1600)
    view.current.setAttribute('viewBox', `${middle - wide / 2} 0 ${wide} 1000`)
    rider.current.style.opacity = span(p, 0.3, 0.36)
    ;[...calls.current.children].forEach((el, i) => {
      const from = CALLS[i][1]
      const t = Math.min(span(p, from, from + 0.05), i === CALLS.length - 1 ? 1 : 1 - span(p, from + 0.15, from + 0.2))
      el.style.opacity = t
      el.style.transform = `translateX(${(1 - t) * -50}px)`
    })
  })
  return (
    <section className="px-scene peak-descent" ref={section} data-tone="" aria-label="The mark becomes the mountain">
      <div className="px-scene__pin">
        <svg ref={view} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" role="img" aria-label="The two triangles of the Peak Club mark grow into a snowy mountain and a snowboarder carves down it">
          <g ref={mountain}>
            <path d={PEAKS[0]} fill="#ffffff" />
            <path d={PEAKS[1]} fill="#ffffff" />
            <path d="M1180 60V1000H1010L1120 640L1060 480L1140 330Z" fill="#D9E6EE" />
            <path d="M1650 420V1000H1560L1610 760Z" fill="#D9E6EE" />
            <path d={TRACK} ref={track} pathLength="1" className="peak-descent__track" />
            <g ref={rider}><rect x="-30" y="-7" width="60" height="14" rx="7" fill="#E4572E" /><circle r="10" cx="-2" cy="-10" fill="#132033" /></g>
          </g>
        </svg>
        <div className="peak-descent__calls" ref={calls} aria-hidden="true">{CALLS.map(([text]) => <p key={text}>{text}</p>)}</div>
      </div>
    </section>
  )
}

export default function PeakClub({ project }) {
  return (
    <>
      <section className="peak-intro" data-tone="">
        <img src={project.heroMedia.src} alt="A snowboarder against a deep blue sky with the white Peak Club mark across the frame" width="1400" height="933" fetchPriority="high" />
      </section>
      <section className="peak-lead" data-tone=""><p className="container px-big px-in">{project.leadQuote}</p><Facts project={project} /></section>
      <Descent />
      <Statement title={project.challenge.statement} body={project.challenge.body} tone="snow" />
      <section className="peak-product" data-tone="snow">
        <div className="container">
          <Shot src="/work/peak-club/peak-product.webp" alt="Peak Club product page for the Terrain cargo pants, with price, sizes and four detail photos" w={1240} h={610} caption="The product page. One garment, shown large, with fit notes a rider would ask for." />
        </div>
      </section>
      <section className="peak-app" data-tone="night">
        <div className="container">
          <div>
            <h2 className="px-big px-in">The shop, in a glove-sized hand</h2>
            <p className="px-text px-in">Big targets, short labels and the same cream and navy as the clothes. From the campaign screen to the bag in two taps.</p>
          </div>
          <Shot src="/work/peak-club/peak-app.webp" alt="Three phones showing the Peak Club app: campaign screen, shop and shopping bag" w={1400} h={1484} />
        </div>
      </section>
      <section data-tone="night"><Features system={project.system} /></section>
      <section data-tone="snow"><Palette colors={project.palette} /></section>
      <section data-tone="snow" aria-label="Principles"><Principles items={project.principles} /></section>
      <Closing project={project} tone="snow" />
    </>
  )
}
