import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { SHEET, foldSheet, projectFacets } from '../src/utils/paperPlane.js'

const all = (facets) => facets.flatMap((f) => f.points)
const span = (facets, axis) => Math.max(...all(facets).map((p) => p[axis])) - Math.min(...all(facets).map((p) => p[axis]))
const area = ({ points }) => points.slice(2).reduce((sum, p, i) => {
  const [a, b] = [points[i + 1], p].map((q) => q.map((v, k) => v - points[0][k]))
  return sum + Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) / 2
}, 0)
const total = (facets) => facets.reduce((sum, f) => sum + area(f), 0)

test('1. Unfolded, the facets make up exactly one flat sheet', () => {
  const flat = foldSheet({})
  assert.equal(flat.length, 16)
  assert.ok(Math.abs(total(flat) - SHEET.width * SHEET.height) < 1e-9)
  assert.ok(all(flat).every((p) => Math.abs(p[2]) < 1e-9))
})

test('2. Folding never stretches the paper', () => {
  for (const fold of [{ corners: 0.4 }, { corners: 1, edges: 0.5 }, { corners: 1, edges: 1, wings: 0.7 }]) {
    assert.ok(Math.abs(total(foldSheet(fold)) - SHEET.width * SHEET.height) < 1e-9)
  }
})

test('3. Folds produce a dart with wings above a keel', () => {
  const plane = foldSheet({ corners: 1, edges: 1, wings: 1 })
  assert.ok(span(plane, 2) > 0.3, 'keel gives the plane depth')
  assert.ok(span(plane, 0) > 0.7 && span(plane, 0) < 1.8, `wingspan ${span(plane, 0)}`)
})

test('4. Both halves mirror each other', () => {
  const plane = foldSheet({ corners: 1, edges: 0.6, wings: 0.3 })
  const xs = all(plane).map((p) => p[0])
  assert.ok(Math.abs(Math.max(...xs) + Math.min(...xs)) < 1e-9)
})

test('5. The flat sheet faces the viewer', () => {
  const view = { x: 0, y: 0, scale: 100, tilt: 0, roll: 0, heading: 0, centre: 1.4 }
  assert.ok(projectFacets(foldSheet({}), {}, view).every((f) => f.front))
})

test('6. Folded flaps are painted over the sheet, showing the coloured side', () => {
  const view = { x: 0, y: 0, scale: 100, tilt: -20, roll: 0, heading: 0, centre: 1.4 }
  for (const fold of [{ corners: 1 }, { corners: 1, edges: 1 }, { corners: 1, edges: 1, wings: 1 }]) {
    const painted = projectFacets(foldSheet(fold), fold, view)
    assert.equal(painted.length, 16)
    assert.equal(painted.at(-1).front, false)
  }
})

test('7. The 3D engine is gone and the section loads with the page', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'))
  assert.ok(!Object.keys(pkg.dependencies).some((name) => name === 'three' || name.startsWith('@react-three')))
  const section = fs.readFileSync(path.resolve('src/components/JourneySection.jsx'), 'utf8')
  assert.match(section, /prefers-reduced-motion/)
  assert.match(section, /if \(!mounted\) return/)
})
