import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { dwell, layoutCards, stageMetrics } from '../src/utils/workGalleryLayout.js'

const metrics = stageMetrics(1280, 800)

test('1. The current project is centred, largest, and its neighbours are smaller', () => {
  const cards = layoutCards(8, 3, metrics)
  assert.equal(cards[3].y, 400)
  assert.equal(cards[3].focus, 1)
  assert.equal(cards[3].width, metrics.cardWidth)
  assert.ok(cards[2].y < 400 && cards[4].y > 400)
  assert.ok(cards[2].width < cards[3].width)
})

test('2. Neighbouring cards keep a constant gap at every scroll position', () => {
  for (let p = 0; p <= 7; p += 0.05) {
    const cards = layoutCards(8, p, metrics).sort((a, b) => a.y - b.y)
    for (let i = 1; i < cards.length; i++) {
      const gap = cards[i].y - cards[i].height / 2 - (cards[i - 1].y + cards[i - 1].height / 2)
      assert.ok(Math.abs(gap - metrics.gap) < 1e-6, `gap ${gap} at ${p}`)
    }
  }
})

test('3. Cards wrap around so the first project still has one above it', () => {
  assert.ok(layoutCards(8, 0, metrics)[7].y < 400)
})

test('4. Dwell rests on whole projects and stays continuous', () => {
  assert.equal(dwell(2), 2)
  assert.equal(dwell(2.15), 2)
  assert.equal(dwell(2.5), 2.5)
  assert.ok(Math.abs(dwell(2.999) - dwell(3)) < 1e-6)
})

test('5. Cards fit inside small and large stages', () => {
  for (const [w, h] of [[320, 568], [375, 812], [768, 1024], [1280, 600], [2560, 1440]]) {
    const m = stageMetrics(w, h)
    assert.ok(m.centerX + m.cardWidth / 2 <= w, `${w}x${h} overflows`)
    assert.ok(m.cardHeight < h)
  }
})

test('6. Gallery is driven by GSAP in step with Lenis and stops drawing once unmounted', () => {
  const read = (file) => fs.readFileSync(path.resolve(file), 'utf8')
  const gallery = read('src/components/WorkSection.jsx')
  assert.match(gallery, /scrub:/)
  assert.ok(gallery.includes("lenis?.on('scroll', ScrollTrigger.update)"))
  assert.ok(gallery.includes("lenis?.off('scroll', ScrollTrigger.update)"))
  assert.match(gallery, /const draw = \(\) => \{[^}]*if \(!mounted\) return/, 'reverting GSAP on unmount must not touch cleared refs')
  assert.match(read('src/components/SmoothScroll.jsx'), /useLayoutEffect\(/, 'Lenis must exist before page effects run')
})
