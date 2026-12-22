import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { TECH_STACK } from '../src/data/solutionsData.js'

const homeSpotlightJsxPath = path.resolve('src/components/HomeServicesSpotlight.jsx')
const layers = fs.readFileSync(path.resolve('src/data/stackLayers.js'), 'utf8')
const stack = fs.readFileSync(path.resolve('src/components/DivisionStack.jsx'), 'utf8')
const stackCss = fs.readFileSync(path.resolve('src/components/DivisionStack.css'), 'utf8')

test('1. Both divisions render the same 3D stack, pausing off screen and for reduced motion', () => {
  assert.match(stackCss, /transform-style: preserve-3d/)
  assert.match(stack, /STACK_LAYERS\[division\]/)
  assert.match(stack, /observeVisibility/)
  assert.match(stack, /prefersReducedMotion\(\)/)
  for (const division of ['development', 'creator']) assert.match(layers, new RegExp(`${division}: \\[`))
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

test('3. Development layers only name listed technologies, with no invented metrics', () => {
  const development = layers.slice(layers.indexOf('development: ['), layers.indexOf('creator: ['))
  const listed = TECH_STACK.flatMap((group) => group.items).join(' ').toLowerCase()
  const shown = [...development.matchAll(/detail: '([^']+)'/g)].flatMap((m) => m[1].split(', '))
  assert.equal(shown.length, 12)
  for (const tech of shown) assert.ok(listed.includes(tech.toLowerCase()), `${tech} is not in TECH_STACK`)
  assert.doesNotMatch(layers, /Conversion|Latency|Retention|99\.98/)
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

test('5. Every layer has resting and selected colours, and the stack sits directly on the page', () => {
  for (const [, id] of layers.matchAll(/\{ id: '(\w+)'/g)) assert.match(stackCss, new RegExp(`\\.is-${id}\\.is-active \\{`))
  const root = stackCss.match(/\.division-stack \{[^}]*\}/)[0]
  assert.doesNotMatch(root, /background|box-shadow|border/)
})
