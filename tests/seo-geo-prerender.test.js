import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { SOLUTIONS, SOLUTION_LIST } from '../src/data/solutionsData.js'

test('1. High-intent solution routes cover Development Division, AI, MVP, London, USA, and Creator Systems', () => {
  const expectedSlugs = [
    'digital-product-development',
    'ai-development',
    'mvp-development',
    'london',
    'usa',
    'creator-systems',
  ]
  for (const slug of expectedSlugs) {
    assert.ok(SOLUTIONS[slug], `Missing solution route definition for ${slug}`)
    assert.ok(SOLUTIONS[slug].title.includes('Flo Studios'), `Title for ${slug} must use Flo Studios`)
  }
  assert.equal(SOLUTION_LIST.length, 6)
})

test('2. App.jsx wires all dedicated solution routes cleanly', () => {
  const appSrc = fs.readFileSync(path.resolve('src/App.jsx'), 'utf8')
  for (const sol of SOLUTION_LIST) {
    assert.ok(appSrc.includes(`path="${sol.path}"`), `App.jsx must wire ${sol.path}`)
  }
})

test('3. No third-party flostudios.co URL leakage exists in source, index.html, or vercel config', () => {
  const filesToCheck = [
    'index.html',
    'vercel.json',
    'public/_redirects',
    'src/components/ShowcaseMotionArt.jsx',
  ]
  for (const rel of filesToCheck) {
    const content = fs.readFileSync(path.resolve(rel), 'utf8').toLowerCase()
    assert.ok(!content.includes('flostudios.co'), `${rel} must not contain flostudios.co`)
  }
})

test('4. Hero statement renders explicit spaces between words for crawler indexing', () => {
  const heroSrc = fs.readFileSync(path.resolve('src/components/Hero.jsx'), 'utf8')
  assert.ok(heroSrc.includes("? ' ' : ''"), 'Hero.jsx must emit space text node between word spans')
})
