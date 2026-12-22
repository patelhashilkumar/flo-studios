import { MOTION_REELS } from '../data/motionReels'

/* Fills use CSS variables so a layer rests in the site's greys and colours up when selected */

const CODE = [
  [['kw', 'export async function '], ['fn', 'createBooking'], ['tx', '(req) {']],
  [['kw', '  const '], ['tx', 'slot = '], ['kw', 'await '], ['fn', 'findSlot'], ['tx', '(req.body)']],
  [['kw', '  if '], ['tx', '(!slot) '], ['kw', 'return '], ['fn', 'conflict'], ['tx', '()']],
  [['kw', '  await '], ['tx', 'db.bookings.'], ['fn', 'insert'], ['tx', '(slot)']],
  [['kw', '  await '], ['fn', 'notify'], ['tx', '(slot.owner, '], ['st', "'confirmed'"], ['tx', ')']],
  [['kw', '  return '], ['fn', 'json'], ['tx', '(slot, { status: '], ['nu', '201'], ['tx', ' })']],
  [['tx', '}']],
]
const WAVE = [18, 34, 58, 92, 70, 44, 80, 120, 96, 60, 36, 66, 104, 132, 88, 52, 74, 40, 62, 28, 16]

function InterfaceArt() {
  return (
    <>
      <rect width="320" height="210" fill="var(--plate)" />
      <rect width="72" height="210" fill="var(--soft)" />
      <circle cx="24" cy="24" r="8" fill="var(--a)" />
      {[52, 74, 96, 118].map((y, i) => <rect key={y} x="16" y={y} width={i ? 34 : 42} height="8" rx="4" fill={i ? 'var(--mid)' : 'var(--a)'} />)}
      <rect x="90" y="18" width="84" height="12" rx="6" fill="#111" />
      <rect x="256" y="14" width="48" height="20" rx="10" fill="#111" />
      <rect x="90" y="46" width="214" height="86" rx="10" fill="var(--soft)" />
      <path d="M90 112C116 104 128 82 152 86s34 26 58 10 40-38 94-34v60a10 10 0 0 1-10 10H100a10 10 0 0 1-10-10z" fill="var(--mid)" />
      <path d="M90 112C116 104 128 82 152 86s34 26 58 10 40-38 94-34" fill="none" stroke="var(--a)" strokeWidth="4" />
      <circle cx="232" cy="78" r="6" fill="#fff" stroke="var(--a)" strokeWidth="4" />
      {['var(--b)', 'var(--c)', 'var(--d)'].map((fill, i) => <rect key={fill} x={90 + i * 74} y="146" width="66" height="48" rx="9" fill={fill} />)}
    </>
  )
}

function CodeArt() {
  return (
    <>
      <rect width="320" height="210" fill="var(--plate)" />
      <rect width="320" height="26" fill="var(--soft)" />
      {['var(--b)', 'var(--c)', 'var(--d)'].map((fill, i) => <circle key={fill} cx={16 + i * 14} cy="13" r="4" fill={fill} />)}
      {CODE.map((line, i) => (
        <text key={i} x="16" y={52 + i * 23} className="stack-code" xmlSpace="preserve">
          {line.map(([kind, text], k) => <tspan key={k} className={`is-${kind}`}>{text}</tspan>)}
        </text>
      ))}
    </>
  )
}

function AiArt() {
  const inputs = [40, 84, 128, 172]
  const middle = [58, 105, 152]
  return (
    <>
      <rect width="320" height="210" fill="var(--plate)" />
      <g stroke="var(--mid)" strokeWidth="1.8">
        {inputs.map((y) => middle.map((m) => <path key={`${y}-${m}`} d={`M52 ${y}L160 ${m}`} />))}
        {middle.map((m) => <path key={m} d={`M160 ${m}L262 105`} />)}
      </g>
      {inputs.map((y) => <circle key={y} cx="52" cy={y} r="10" fill="var(--b)" />)}
      {middle.map((y) => <circle key={y} cx="160" cy={y} r="14" fill="var(--a)" />)}
      <circle cx="262" cy="105" r="32" fill="var(--a)" opacity=".18" />
      <circle cx="262" cy="105" r="22" fill="var(--c)" />
      <path d="M262 93l3.4 8.6L274 105l-8.6 3.4L262 117l-3.4-8.6L250 105l8.6-3.4z" fill="var(--d)" />
    </>
  )
}

function CloudArt() {
  return (
    <>
      <rect width="320" height="210" fill="var(--plate)" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(20 ${22 + i * 58})`}>
          <rect width="166" height="46" rx="9" fill="var(--a)" />
          <circle cx="20" cy="23" r="5" fill="var(--b)" className="stack-led" style={{ animationDelay: `${i * 0.4}s` }} />
          <circle cx="36" cy="23" r="5" fill="var(--c)" />
          {[60, 78, 96, 114, 132].map((x) => <rect key={x} x={x} y="13" width="9" height="20" rx="3" fill="var(--plate)" />)}
        </g>
      ))}
      <path d="M208 60c0-22 92-22 92 0v90c0 22-92 22-92 0z" fill="var(--d)" />
      <ellipse cx="254" cy="60" rx="46" ry="16" fill="#fff" />
      <path d="M208 90c0 22 92 22 92 0M208 120c0 22 92 22 92 0" fill="none" stroke="var(--plate)" strokeWidth="5" />
    </>
  )
}

function PublishArt() {
  const crop = 'xMidYMid slice'
  return (
    <>
      <rect width="320" height="210" fill="var(--plate)" />
      <g className="stack-photo">
        <image href={MOTION_REELS.blitzit.poster} x="16" y="16" width="196" height="110" preserveAspectRatio={crop} />
        <image href={MOTION_REELS.apple.poster} x="16" y="138" width="56" height="56" preserveAspectRatio={crop} />
        <svg x="224" y="16" width="80" height="142" viewBox="0 0 80 142">
          <image href={MOTION_REELS.sv.poster} width="80" height="142" preserveAspectRatio={crop} />
        </svg>
      </g>
      <rect x="84" y="142" width="128" height="12" rx="6" fill="#111" />
      <rect x="84" y="164" width="92" height="8" rx="4" fill="var(--mid)" />
      <rect x="84" y="180" width="64" height="8" rx="4" fill="var(--mid)" />
      <rect x="224" y="168" width="80" height="26" rx="13" fill="var(--a)" />
      <path d="M259 175l12 6-12 6z" fill="#fff" />
    </>
  )
}

function SoundArt() {
  return (
    <>
      <rect width="320" height="210" fill="var(--plate)" />
      <path d="M16 105h288" stroke="var(--soft)" strokeWidth="2" />
      {WAVE.map((h, i) => <rect key={i} x={18 + i * 13.8} y={105 - h / 2} width="7" height={h} rx="3.5" fill={i < 12 ? 'var(--a)' : 'var(--mid)'} />)}
      <path d="M180 20v170" stroke="var(--c)" strokeWidth="3" />
      <circle cx="180" cy="20" r="7" fill="var(--c)" />
    </>
  )
}

function EditArt() {
  const clips = [
    [[16, 88, 'a'], [110, 60, 'b'], [176, 128, 'a']],
    [[44, 120, 'c'], [172, 76, 'd']],
    [[16, 60, 'd'], [84, 142, 'b'], [234, 70, 'c']],
  ]
  return (
    <>
      <rect width="320" height="210" fill="var(--plate)" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${16 + i * 24} 14v${i % 3 ? 7 : 13}`} stroke="var(--mid)" strokeWidth="2.5" />)}
      {clips.map((row, r) => (
        <g key={r}>
          <rect x="16" y={42 + r * 52} width="288" height="42" rx="8" fill="var(--soft)" />
          {row.map(([x, w, tone]) => <rect key={x} x={x} y={42 + r * 52} width={w} height="42" rx="8" fill={`var(--${tone})`} />)}
        </g>
      ))}
      <path d="M154 26v170" stroke="#111" strokeWidth="3" />
      <path d="M145 22h18v9l-9 9-9-9z" fill="#111" />
    </>
  )
}

function ScriptArt() {
  return (
    <>
      <rect width="320" height="210" fill="var(--plate)" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${16 + i * 100} 18)`}>
          <rect width="88" height="58" rx="7" fill="var(--soft)" stroke="var(--a)" strokeWidth="2.5" />
          {i === 0 && <><circle cx="44" cy="24" r="9" fill="var(--a)" /><path d="M26 52c4-20 32-20 36 0" fill="var(--a)" /></>}
          {i === 1 && <path d="M8 50l22-26 16 16 12-12 22 22z" fill="var(--a)" />}
          {i === 2 && <path d="M36 18l20 11-20 11z" fill="var(--a)" />}
        </g>
      ))}
      {[96, 116, 136, 156, 176].map((y, i) => <rect key={y} x="16" y={y} width={[250, 286, 214, 270, 150][i]} height="9" rx="4.5" fill={i === 2 ? 'var(--c)' : 'var(--mid)'} />)}
    </>
  )
}

const ART = {
  cloud: CloudArt,
  ai: AiArt,
  code: CodeArt,
  interface: InterfaceArt,
  script: ScriptArt,
  edit: EditArt,
  sound: SoundArt,
  publish: PublishArt,
}

export default function StackArt({ id }) {
  const Art = ART[id]
  return <Art />
}
