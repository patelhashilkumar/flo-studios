export function gearPath(cx, cy, rOut, rIn, teeth) {
  const step = (Math.PI * 2) / teeth
  let d = ''
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    const p = (r, o) => {
      const ang = a + o * step
      return `${(cx + r * Math.cos(ang)).toFixed(1)} ${(cy + r * Math.sin(ang)).toFixed(1)}`
    }
    d += `${i === 0 ? 'M' : 'L'}${p(rIn, 0)} L${p(rOut, 0.12)} L${p(rOut, 0.38)} L${p(rIn, 0.5)} `
  }
  return d + 'Z'
}
