import { FEATURED_DUO_PAIRS, CATALOG_ITEMS } from '../src/data/workCatalog.js'
import { observeVideoPlayback } from '../src/utils/observeVisibility.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CASE_STUDIES } from '../src/data/caseStudiesData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

const EXPECTED_SLUGS = [
  'drone-sim',
  'c4future',
  'ember-salt',
  'relay',
  'peak-club',
  'apple-motion',
  'blitzit-motion',
  'sv-showreel',
]

test('1. CASE_STUDIES dictionary exports all 8 client project case studies', () => {
  for (const slug of EXPECTED_SLUGS) {
    assert.ok(CASE_STUDIES[slug], `Missing case study data for slug: ${slug}`)
    const study = CASE_STUDIES[slug]
    assert.strictEqual(study.slug, slug)
    assert.ok(study.title && study.title.length > 0, `Missing title for ${slug}`)
    assert.ok(study.client && study.client.length > 0, `Missing client for ${slug}`)
    assert.ok(study.discipline && study.discipline.length > 0, `Missing discipline for ${slug}`)
    assert.ok(study.quote && study.quote.length > 0, `Missing quote for ${slug}`)
  }
})

test('2. Each case study defines complete palette, system architecture, and categorized deliverables', () => {
  for (const slug of EXPECTED_SLUGS) {
    const study = CASE_STUDIES[slug]

    // Palette validation
    assert.ok(Array.isArray(study.palette) && study.palette.length >= 4, `Palette must have >= 4 swatches for ${slug}`)
    study.palette.forEach((swatch) => {
      assert.ok(swatch.name, `Swatch missing name in ${slug}`)
      assert.ok(/^#[0-9A-Fa-f]{6}$/.test(swatch.hex), `Invalid hex format ${swatch.hex} in ${slug}`)
      assert.ok(swatch.role, `Swatch missing role in ${slug}`)
    })

    // System features validation
    assert.ok(study.system && Array.isArray(study.system.features), `Missing system features in ${slug}`)
    assert.ok(study.system.features.length >= 3, `Expected at least 3 features in ${slug}`)

    // Deliverables validation
    assert.ok(Array.isArray(study.deliverables) && study.deliverables.length >= 3, `Expected at least 3 deliverable groups in ${slug}`)
    study.deliverables.forEach((deliv) => {
      assert.ok(deliv.group, `Deliverable missing group name in ${slug}`)
      assert.ok(Array.isArray(deliv.items) && deliv.items.length > 0, `Deliverable group empty in ${slug}`)
    })
  }
})

test('3. All referenced media files exist on disk in public/', () => {
  for (const slug of EXPECTED_SLUGS) {
    const study = CASE_STUDIES[slug]

    if (study.heroMedia.type === 'image') {
      const imgPath = path.join(rootDir, 'public', study.heroMedia.src.replace(/^\//, ''))
      assert.ok(fs.existsSync(imgPath), `Hero image file not found on disk: ${imgPath} for ${slug}`)
    } else if (study.heroMedia.type === 'video') {
      const mp4Path = path.join(rootDir, 'public', study.heroMedia.mp4.replace(/^\//, ''))
      assert.ok(fs.existsSync(mp4Path), `Hero video file not found on disk: ${mp4Path} for ${slug}`)
    }

    if (study.showcase?.items) {
      study.showcase.items.forEach((item) => {
        const itemPath = path.join(rootDir, 'public', item.src.replace(/^\//, ''))
        assert.ok(fs.existsSync(itemPath), `Showcase item file not found on disk: ${itemPath} for ${slug}`)
      })
    }
  }
})

test('4. App.jsx registers /work/:slug and WorkPage links point to internal case study routes', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'src/App.jsx'), 'utf-8')
  assert.ok(appSrc.includes('path="/work/:slug"'), 'App.jsx must route /work/:slug')
  assert.ok(appSrc.includes('ProjectCaseStudy'), 'App.jsx must import and use ProjectCaseStudy')

  for (const slug of EXPECTED_SLUGS) {
    assert.ok(CATALOG_ITEMS.some(item => item.href === '/work/' + slug), slug)
  }
})

test('5. Projects do not repeat across duo showcase rows or catalog lists', () => {
  const rows = FEATURED_DUO_PAIRS.flatMap(row => [row.left, row.right].filter(Boolean))
  assert.deepEqual(rows.map(item => item.href), CATALOG_ITEMS.map(item => item.href))
  assert.equal(new Set(rows.map(item => item.href)).size, 9)
  assert.equal(rows.length, 9)
  assert.ok(rows.every(item => item.catalogTitle && item.image))

  // Verify WorkSection has no duplicate slugs
  const workSectionSrc = fs.readFileSync(path.join(rootDir, 'src/components/WorkSection.jsx'), 'utf-8')
  const workSectionSlugs = [...workSectionSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1])
  const uniqueSlugs = new Set(workSectionSlugs)
  assert.strictEqual(
    uniqueSlugs.size,
    workSectionSlugs.length,
    `WorkSection has duplicate project slugs: ${workSectionSlugs.filter((e, i, a) => a.indexOf(e) !== i)}`
  )

  // Verify no foreign placeholder projects remain
  assert.ok(!workSectionSrc.includes('feeld-app'), 'WorkSection must not contain feeld')
  assert.ok(!workSectionSrc.includes('oura-app'), 'WorkSection must not contain oura')
  assert.ok(!workSectionSrc.includes('perfected'), 'WorkSection must not contain perfected')
  assert.ok(!workSectionSrc.includes('iru-launch'), 'WorkSection must not contain iru')
})

test('6. Preview playback tracks viewport, tab visibility, and cleanup', () => {
  let observe, disconnected = false
  const doc = new EventTarget()
  doc.hidden = false
  const calls = []
  const video = {
    play: () => { calls.push('play'); return Promise.resolve() },
    pause: () => calls.push('pause'),
  }
  const originalDocument = globalThis.document
  const originalObserver = globalThis.IntersectionObserver
  globalThis.document = doc
  globalThis.IntersectionObserver = class {
    constructor(callback) { observe = callback }
    observe(target) { assert.equal(target, video) }
    disconnect() { disconnected = true }
  }
  try {
    const stop = observeVideoPlayback(video, 0.05)
    observe([{ isIntersecting: true, intersectionRatio: 1 }])
    doc.hidden = true
    doc.dispatchEvent(new Event('visibilitychange'))
    observe([{ isIntersecting: false, intersectionRatio: 0 }])
    doc.hidden = false
    doc.dispatchEvent(new Event('visibilitychange'))
    assert.deepEqual(calls, ['pause', 'play', 'pause', 'pause', 'pause'])
    stop()
    const count = calls.length
    doc.dispatchEvent(new Event('visibilitychange'))
    assert.equal(calls.length, count)
    assert.ok(disconnected)
  } finally {
    if (originalDocument === undefined) delete globalThis.document
    else globalThis.document = originalDocument
    if (originalObserver === undefined) delete globalThis.IntersectionObserver
    else globalThis.IntersectionObserver = originalObserver
  }
})
