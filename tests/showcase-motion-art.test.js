import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { DIVISIONS } from '../src/data/divisionsData.js'
import { TECH_STACK } from '../src/data/solutionsData.js'
import { STAGE_NAMES } from '../src/data/stageNames.js'

const showcaseJsxPath = path.resolve('src/components/ShowcaseMotionArt.jsx')
const showcaseCssPath = path.resolve('src/components/ShowcaseMotionArt.css')
const homeSpotlightJsxPath = path.resolve('src/components/HomeServicesSpotlight.jsx')

test('1. Creator showcase wipes from storyboard to finished videos', () => {
  const jsx = fs.readFileSync(showcaseJsxPath, 'utf8')
  const scene = fs.readFileSync(path.resolve('src/components/ShowcaseScene.jsx'), 'utf8')
  for (const name of ['CreatorSketch', 'CreatorFinal']) {
    assert.match(scene, new RegExp(`function ${name}\\(`), `${name} layer must exist`)
  }
  assert.match(fs.readFileSync(showcaseCssPath, 'utf8'), /clip-path: inset\([^;]*var\(--p\)/)

  // Pauses off screen and respects reduced motion
  assert.match(jsx, /observeVisibility/)
  assert.match(jsx, /prefers-reduced-motion/)
  assert.match(jsx, /tween\?\.kill\(\)/)
})

test('2. HomeServicesSpotlight replaces static preview boxes with ShowcaseMotionArt', () => {
  const jsx = fs.readFileSync(homeSpotlightJsxPath, 'utf8')

  // Import check
  assert.match(jsx, /import ShowcaseMotionArt from '\.\/ShowcaseMotionArt'/, 'Should import ShowcaseMotionArt')

  // Both divisions integrated
  assert.match(jsx, /<ShowcaseMotionArt division="development" \/>/, 'Should render development motion art')
  assert.match(jsx, /<ShowcaseMotionArt division="creator" \/>/, 'Should render creator motion art')

  // Legacy mock boxes eliminated
  assert.ok(!jsx.includes('showcase-canvas__preview-box--studio'), 'Should remove legacy studio preview box')
  assert.ok(!jsx.includes('showcase-canvas__preview-grid'), 'Should remove legacy static preview grid')
})

test('3. Showcase uses the real stage names and no invented metrics', () => {
  const creator = DIVISIONS.find((division) => division.id === 'creator')
  assert.deepEqual(STAGE_NAMES.creator, creator.stages.map((s) => s.title || s.name))
  const source = fs.readFileSync(showcaseJsxPath, 'utf8') + fs.readFileSync(path.resolve('src/components/ShowcaseScene.jsx'), 'utf8') + fs.readFileSync(path.resolve('src/components/ProductStack.jsx'), 'utf8')
  assert.doesNotMatch(source, /Conversion|Latency|Retention|99\.98/)
})

test('4. HomeServicesSpotlight CSS eliminates clutter and fake controls', () => {
  const homeCssPath = path.resolve('src/components/HomeServicesSpotlight.css')
  const css = fs.readFileSync(homeCssPath, 'utf8')

  // Clean wrapper styling matching site theme
  assert.match(css, /\.home-spotlight__showcase-wrap/, 'Should define .home-spotlight__showcase-wrap')
  assert.ok(!css.includes('.showcase-bottom-bar'), 'Should eliminate fake pause button and dashes')
  assert.ok(!css.includes('.showcase-token'), 'Should eliminate toy sticker tokens')
  assert.ok(!css.includes('.showcase-mobile-device'), 'Should eliminate cluttered mobile device mock')
})

test('5. Development showcase is a 3D stack built from the listed technologies', () => {
  const stack = fs.readFileSync(path.resolve('src/components/ProductStack.jsx'), 'utf8')
  const css = fs.readFileSync(path.resolve('src/components/ProductStack.css'), 'utf8')
  assert.match(css, /transform-style: preserve-3d/)
  assert.match(stack, /prefers-reduced-motion/)
  assert.match(stack, /observeVisibility/)

  const listed = TECH_STACK.flatMap((group) => group.items).join(' ').toLowerCase()
  const shown = [...stack.matchAll(/tech: '([^']+)'/g)].flatMap((m) => m[1].split(', '))
  assert.equal(shown.length, 12)
  for (const tech of shown) assert.ok(listed.includes(tech.toLowerCase()), `${tech} is not in TECH_STACK`)
})
