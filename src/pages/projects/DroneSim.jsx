import { useMemo, useRef } from 'react'
import { Closing, Facts, Features, Palette, Principles, Shot, Statement } from './kit.jsx'
import { ease, fitCanvas, span, useScrub } from './scroll.js'
import { CITY, buildCity, plan, resample, smooth } from './flightPlan.js'
import './DroneSim.css'

const STAGES = [
  { at: 0, name: 'Search', text: 'The planner throws out branches at random and keeps the cheapest way to reach every point.' },
  { at: 0.42, name: 'Connect', text: 'Once a branch reaches the goal, the route is traced back through the tree.' },
  { at: 0.58, name: 'Smooth', text: 'A B-spline rounds off the corners into something a drone can actually fly.' },
  { at: 0.74, name: 'Fly', text: 'Each drone follows its own cleared route across the same city.' },
]
const COLORS = ['#6366F1', '#0E9F78', '#C2571A']

function FlightScene() {
  const canvas = useRef(null)
  const words = useRef(null)
  const flights = useRef(null)

  const draw = (p) => {
    if (!flights.current) {
      const blocks = buildCity()
      flights.current = {
        blocks,
        routes: [
          plan(blocks, { x: 0.6, y: 18.8 }, { x: 29, y: 1 }, 5),
          plan(blocks, { x: 0.6, y: 0.5 }, { x: 29.2, y: 17.6 }, 23),
          plan(blocks, { x: 14.6, y: 19.4 }, { x: 17.6, y: 0.4 }, 41),
        ].map((r) => ({ ...r, raw: resample(r.route), curve: smooth(r.route) })),
      }
    }
    const { blocks, routes } = flights.current
    const { ctx, width, height } = fitCanvas(canvas.current)
    ctx.clearRect(0, 0, width, height)

    // Camera: high, slowly turning around the middle of the city
    const turn = -0.32 + ease(p) * 0.5
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
    const tilt = 0.86
    const phone = width < 900
    const zoom = phone ? width / 27 : Math.min(width / 41, height / 22)
    const project = (x, y, z) => {
      const dx = x - CITY.w / 2
      const dy = y - CITY.h / 2
      const across = dx * cos - dy * sin
      const deep = dx * sin + dy * cos
      const scale = (zoom * 48) / (48 - deep * tilt)
      return [width * (phone ? 0.5 : 0.635) + across * scale, height * (phone ? 0.64 : 0.55) + (deep * tilt - z * 0.8) * scale, deep]
    }
    const shape = (points, fill) => {
      ctx.fillStyle = fill
      ctx.beginPath()
      points.forEach((q, i) => { const [x, y] = project(...q); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y) })
      ctx.closePath()
      ctx.fill()
    }
    const line = (points, color, thickness) => {
      ctx.strokeStyle = color
      ctx.lineWidth = thickness
      ctx.lineJoin = 'round'
      ctx.beginPath()
      points.forEach((q, i) => { const [x, y] = project(...q); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y) })
      ctx.stroke()
    }

    // Ground grid
    for (let x = 0; x <= CITY.w; x += 1) line([[x, 0, 0], [x, CITY.h, 0]], 'rgba(21,32,51,0.10)', 1)
    for (let y = 0; y <= CITY.h; y += 1) line([[0, y, 0], [CITY.w, y, 0]], 'rgba(21,32,51,0.10)', 1)

    // The search tree lies on the ground, so the buildings stand in front of it
    const grown = span(p, 0, 0.44)
    const fade = 1 - span(p, 0.56, 0.72) * 0.8
    routes.forEach(({ nodes }, k) => {
      ctx.strokeStyle = COLORS[k]
      ctx.globalAlpha = 0.42 * fade
      ctx.lineWidth = 1
      ctx.beginPath()
      const upto = Math.floor(nodes.length * (0.03 + grown * 0.97))
      for (let i = 1; i < upto; i++) {
        const from = nodes[nodes[i].parent]
        const [ax, ay] = project(from.x, from.y, 0)
        const [bx, by] = project(nodes[i].x, nodes[i].y, 0)
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
      }
      ctx.stroke()
      ctx.globalAlpha = 1
    })

    // Buildings, furthest first, showing only the faces turned to the camera
    const sorted = blocks.map((b) => [b, project(b.x + b.w / 2, b.y + b.d / 2, 0)[2]]).sort((a, b) => a[1] - b[1])
    for (const [b] of sorted) {
      const [x1, y1, x2, y2, h] = [b.x, b.y, b.x + b.w, b.y + b.d, b.h]
      shape([[x1, y1, 0], [x1 - h * 0.45, y1 - h * 0.3, 0], [x1 - h * 0.45, y2 - h * 0.3, 0], [x2 - h * 0.45, y2 - h * 0.3, 0], [x2, y2, 0]], 'rgba(21,32,51,0.13)')
      if (sin < 0) shape([[x1, y1, 0], [x1, y2, 0], [x1, y2, h], [x1, y1, h]], '#111B2C')
      else shape([[x2, y1, 0], [x2, y2, 0], [x2, y2, h], [x2, y1, h]], '#111B2C')
      shape([[x1, y2, 0], [x2, y2, 0], [x2, y2, h], [x1, y2, h]], '#1A2740')
      shape([[x1, y1, h], [x2, y1, h], [x2, y2, h], [x1, y2, h]], '#2B3B58')
    }

    // Routes: straight at first, then eased into the spline
    const found = span(p, 0.42, 0.58)
    const bend = ease(span(p, 0.58, 0.74))
    const flown = ease(span(p, 0.74, 0.98))
    routes.forEach(({ raw, curve }, k) => {
      const path = raw.map((q, i) => [q.x + (curve[i].x - q.x) * bend, q.y + (curve[i].y - q.y) * bend, 0.9])
      const shown = path.slice(0, Math.max(1, Math.ceil(path.length * found)))
      if (found > 0) {
        line(shown, '#EDEFF3', 8)
        line(shown, COLORS[k], 3.5)
      }
      for (const [end, filled] of [[path[0], true], [path[path.length - 1], false]]) {
        const [x, y] = project(end[0], end[1], 0)
        ctx.beginPath()
        ctx.arc(x, y, 7, 0, Math.PI * 2)
        ctx.fillStyle = filled ? COLORS[k] : '#EDEFF3'
        ctx.strokeStyle = COLORS[k]
        ctx.lineWidth = 3
        ctx.fill()
        ctx.stroke()
      }
      // The drone: four rotors on a cross
      const spot = path[Math.round((path.length - 1) * flown * (1 - k * 0.02))]
      const [cx, cy] = project(spot[0], spot[1], 1.7)
      const [gx, gy] = project(spot[0], spot[1], 0)
      const size = Math.max(9, zoom * 0.42)
      ctx.fillStyle = 'rgba(17,27,44,0.18)'
      ctx.beginPath()
      ctx.ellipse(gx, gy, size, size * 0.6, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#0B0D12'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx - size, cy - size * 0.6); ctx.lineTo(cx + size, cy + size * 0.6)
      ctx.moveTo(cx + size, cy - size * 0.6); ctx.lineTo(cx - size, cy + size * 0.6)
      ctx.stroke()
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ctx.beginPath()
        ctx.ellipse(cx + sx * size, cy + sy * size * 0.6, size * 0.5, size * 0.32, 0, 0, Math.PI * 2)
        ctx.fillStyle = '#EDEFF3'
        ctx.lineWidth = 2
        ctx.fill()
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2)
      ctx.fillStyle = COLORS[k]
      ctx.fill()
    })

    const now = STAGES.findLastIndex((s) => p >= s.at)
    ;[...words.current.children].forEach((li, i) => li.classList.toggle('is-now', i === now))
  }

  const section = useScrub(draw)
  return (
    <section className="px-scene drone-flight" ref={section} data-tone="" aria-label="How the planner finds a route">
      <div className="px-scene__pin">
        <canvas ref={canvas} role="img" aria-label="A search tree spreads through a model city, becomes three smooth routes, and three drones fly them" />
        <ol ref={words}>{STAGES.map((s) => <li key={s.name}><h2>{s.name}</h2><p>{s.text}</p></li>)}</ol>
      </div>
    </section>
  )
}

// The title is the first obstacle course: one route threads the gaps between the letters
const LETTERS = [['3', 100], ['D', 285], ['P', 565], ['A', 750], ['T', 922], ['H', 1098]]
const ROUTE = 'M-6 330C10 330 -6 50 100 50S188 130 190 200S205 350 290 350S400 300 425 200S470 50 565 50S655 130 660 200S680 350 750 350S832 290 836 200S850 50 922 50S1005 130 1010 200S1025 350 1098 350S1196 300 1196 214'

export default function DroneSim({ project }) {
  const grid = useMemo(() => Array.from({ length: 24 }, (_, i) => i * 50), [])
  return (
    <>
      <section className="drone-intro" data-tone="">
        <svg viewBox="-20 0 1240 400" aria-hidden="true">
          {grid.map((x) => <path key={x} d={`M${x} 0V400`} className="drone-intro__grid" />)}
          {grid.slice(0, 9).map((y) => <path key={y} d={`M-20 ${y}H1220`} className="drone-intro__grid" />)}
          {LETTERS.map(([letter, x], i) => <text key={letter} x={x} y="297" textAnchor="middle" style={{ '--i': i }}>{letter}</text>)}
          <path d={ROUTE} pathLength="1" className="drone-intro__halo" />
          <path d={ROUTE} pathLength="1" className="drone-intro__route" />
          <g className="drone-intro__drone" style={{ offsetPath: `path("${ROUTE}")` }}>
            <path d="M-15 -15L15 15M15 -15L-15 15" />
            {[[-15, -15], [15, -15], [-15, 15], [15, 15]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" />)}
          </g>
        </svg>
        <p className="container">{project.leadQuote}</p>
      </section>
      <Shot className="px-bleed drone-hero" src={project.heroMedia.src} alt={project.heroMedia.alt} w={2561} h={1365} />
      <Facts project={project} />
      <FlightScene />
      <Statement title={project.challenge.statement} body={project.challenge.body} tone="night" />
      <section className="drone-details" data-tone="night">
        <div className="container">
          <Shot src="/work/drone-sim/city.webp" alt="The simulator's city model: navy blocks on a white grid, with drones waiting at the edges" w={1450} h={950} caption="The obstacle field. Every block is a volume the planner has to route around." />
          <Shot src="/work/drone-sim/log.webp" alt="The simulator's log panel: dashboard loaded, connected to backend, map received with 730 blocks" w={531} h={360} caption="The live log, streamed from the planning server." />
        </div>
      </section>
      <section data-tone=""><Palette colors={project.palette} /></section>
      <section data-tone=""><Features system={project.system} /></section>
      <section data-tone="" aria-label="Principles"><Principles items={project.principles} /></section>
      <Closing project={project} tone="" />
    </>
  )
}
