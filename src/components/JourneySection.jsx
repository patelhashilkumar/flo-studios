import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { foldSheet, projectFacets } from '../utils/paperPlane'
import './JourneySection.css'

gsap.registerPlugin(ScrollTrigger)

// The eleven Development stages, grouped into the four moments of the fold
const STEPS = [
  { name: 'Idea', at: 0, from: 0, text: 'It starts as a sketch. We plan the product with you, research the market and agree scope, cost and timeline.' },
  { name: 'Design', at: 0.33, from: 0.14, text: 'The first folds decide everything after them, so UI, UX and technical architecture are settled before we build.' },
  { name: 'Build', at: 0.68, from: 0.42, text: 'One team develops and tests it, so nothing gets lost in a handoff between designers and engineers.' },
  { name: 'Launch', at: 1, from: 0.72, text: 'We release it, then stay on to support, maintain and keep improving it.' },
]
const FACETS = Array.from({ length: 16 }, (_, i) => i)
const FLIGHT = 'M400 400C470 300 650 310 650 460S470 640 390 510 440 210 720 90'

const paint = ({ front, light }) => (front
  ? `hsl(240 12% ${(84 + light * 15.5).toFixed(1)}%)`
  : `hsl(3 ${(68 + light * 8).toFixed(0)}% ${(37 + light * 17).toFixed(1)}%)`)
const outline = (points) => `M${points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`

export default function JourneySection() {
  const track = useRef(null)
  const flight = useRef(null)
  const reveal = useRef(null)
  const shadow = useRef(null)
  const silhouette = useRef(null)
  const sheets = useRef([])
  const inks = useRef([])
  const [step, setStep] = useState(0)

  useEffect(() => {
    let mounted = true
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pose = { corners: 0, edges: 0, wings: 0, x: 400, y: 400, scale: 216, tilt: -14, roll: -9, heading: -7, centre: 1.4, fly: 0, steer: 0 }

    // Sample the flight once: position and a heading that never jumps through the loop
    const length = flight.current.getTotalLength()
    let previous = 0
    const route = Array.from({ length: 161 }, (_, i) => {
      const at = (i / 160) * length
      const p = flight.current.getPointAtLength(at)
      const a = flight.current.getPointAtLength(Math.max(0, at - 1))
      const b = flight.current.getPointAtLength(Math.min(length, at + 1))
      let heading = -Math.atan2(b.x - a.x, a.y - b.y) * (180 / Math.PI)
      heading += Math.round((previous - heading) / 360) * 360
      previous = heading
      return { x: p.x, y: p.y, heading }
    })

    const draw = () => {
      // Reverting the timeline on unmount renders it once more, after React has cleared the refs
      if (!mounted) return
      const view = { ...pose }
      if (pose.fly > 0) {
        const at = pose.fly * 160
        const i = Math.min(159, Math.floor(at))
        const mix = (key) => gsap.utils.interpolate(route[i][key], route[i + 1][key], at - i)
        view.x = mix('x')
        view.y = mix('y')
        view.heading = gsap.utils.interpolate(pose.heading, mix('heading'), pose.steer)
      }
      const painted = projectFacets(foldSheet(pose), pose, view)
      silhouette.current.setAttribute('d', painted.map((f) => outline(f.points)).join(''))
      painted.forEach((facet, i) => {
        const fill = paint(facet)
        sheets.current[i].setAttribute('d', outline(facet.points))
        sheets.current[i].setAttribute('fill', fill)
        sheets.current[i].setAttribute('stroke', fill)
        inks.current[i].setAttribute('d', facet.front
          ? facet.strokes.map(([a, b]) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`).join('')
          : '')
        inks.current[i].setAttribute('stroke-width', (view.scale / 82).toFixed(2))
      })
      const lift = 1 + pose.fly * 0.6
      shadow.current.setAttribute('transform', `translate(${view.x.toFixed(1)} ${(view.y + view.scale * 1.66 * lift).toFixed(1)}) scale(${(view.scale / 216).toFixed(3)})`)
      shadow.current.setAttribute('opacity', (1 - pose.fly * 0.65).toFixed(2))
      reveal.current.setAttribute('stroke-dashoffset', 1 - pose.fly)
    }
    draw()

    const ctx = gsap.context(() => {
      gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        onUpdate() {
          draw()
          const progress = this.progress()
          setStep(STEPS.findLastIndex((s) => progress >= s.from))
        },
        scrollTrigger: { trigger: track.current, start: 'top top', end: 'bottom bottom', scrub: reducedMotion ? true : 0.9 },
      })
        .to(pose, { corners: 1, tilt: -24, roll: -12, heading: 4, duration: 0.2 }, 0.1)
        .to(pose, { edges: 1, tilt: -32, roll: -14, heading: 9, scale: 212, duration: 0.17 }, 0.38)
        .to(pose, { wings: 1, tilt: -52, roll: -20, heading: 22, scale: 200, centre: 1.65, duration: 0.15 }, 0.54)
        .to(pose, { fly: 1, ease: 'power1.inOut', duration: 0.27 }, 0.72)
        .to(pose, { steer: 1, duration: 0.05 }, 0.72)
        .to(pose, { scale: 74, tilt: -46, roll: -10, duration: 0.24 }, 0.73)
        .set({}, {}, 1)
    })

    return () => {
      mounted = false
      ctx.revert()
    }
  }, [])

  function goTo(target) {
    const range = track.current.offsetHeight - window.innerHeight
    const top = window.scrollY + track.current.getBoundingClientRect().top + range * target
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.6, easing: gsap.parseEase('power3.inOut') })
    else window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return (
    <section className="journey" id="workflow" ref={track}>
      <div className="journey__stage">
        <div className="journey__copy">
          <h2 className="journey__title">The Journey</h2>
          <p className="journey__intro">How an idea on paper becomes something that flies.</p>
          <ol className="journey__steps">
            {STEPS.map((item, i) => (
              <li key={item.name} className={step === i ? 'is-active' : undefined}>
                <button type="button" aria-current={step === i ? 'step' : undefined} onClick={() => goTo(item.at)}>
                  <span>{i + 1}</span>{item.name}
                </button>
                <div className="journey__text"><p>{item.text}</p></div>
              </li>
            ))}
          </ol>
        </div>

        <svg className="journey__scene" viewBox="0 0 800 800" role="img"
          aria-label="A sheet of paper with a sketched idea folds into a red paper plane and takes off">
          <defs>
            <radialGradient id="journey-shadow">
              <stop offset="0" stopColor="#14141c" stopOpacity=".26" />
              <stop offset=".55" stopColor="#14141c" stopOpacity=".09" />
              <stop offset="1" stopColor="#14141c" stopOpacity="0" />
            </radialGradient>
            <mask id="journey-trail" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="800">
              <path ref={reveal} d={FLIGHT} pathLength="1" fill="none" stroke="#fff" strokeWidth="12" strokeDasharray="1" strokeDashoffset="1" />
            </mask>
          </defs>
          <path ref={flight} d={FLIGHT} mask="url(#journey-trail)" fill="none" stroke="#b9bac6" strokeWidth="2.5" strokeDasharray="3 11" strokeLinecap="round" />
          <ellipse ref={shadow} rx="250" ry="46" fill="url(#journey-shadow)" />
          <path ref={silhouette} className="journey__edge" />
          {FACETS.map((i) => (
            <g key={i}>
              <path ref={(el) => { sheets.current[i] = el }} strokeWidth="1.8" strokeLinejoin="round" />
              <path ref={(el) => { inks.current[i] = el }} className="journey__ink" />
            </g>
          ))}
        </svg>
      </div>
    </section>
  )
}
