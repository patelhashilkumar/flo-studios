import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { DESCRIPTION_LIMIT, TITLE_LIMIT, clip } from '../src/data/seo.js'
import { buildRoutes } from '../scripts/prerender.mjs'
import { BLOG_POSTS } from '../src/data/blogsData.js'

const files = fs.readdirSync('src', { recursive: true }).map((f) => path.join('src', f)).filter((f) => /\.(jsx?|css)$/.test(f))
const source = files.map((f) => [f, fs.readFileSync(f, 'utf8')])

test('1. No images are loaded from other companies or stock libraries', () => {
  for (const [file, code] of source) {
    assert.ok(!/storyblok\.com|unsplash\.com|framerusercontent\.com/.test(code), `${file} uses a third-party image`)
  }
})

test('2. The About page only names real projects as clients', () => {
  const about = fs.readFileSync('src/pages/AboutPage.jsx', 'utf8')
  assert.doesNotMatch(about, /Spotify|Electronic Arts|ŌURA|including Google/)
})

test('3. Every page fits search result limits and has a unique title', () => {
  const routes = buildRoutes()
  for (const { path: url, title, description } of routes) {
    assert.ok(title.length <= TITLE_LIMIT, `${url} title is ${title.length} characters`)
    assert.ok(description.length >= 50 && description.length <= DESCRIPTION_LIMIT, `${url} description is ${description.length} characters`)
  }
  assert.equal(new Set(routes.map((r) => r.title)).size, routes.length)
})

test('4. clip ends on a whole sentence or word', () => {
  assert.equal(clip('Short.'), 'Short.')
  assert.equal(clip('One full sentence here. Then more words follow', 30), 'One full sentence here.')
  assert.equal(clip('several plain words without any stop', 20), 'several plain words…')
})

test('5. Every article has a real publish date', () => {
  for (const post of BLOG_POSTS) assert.match(post.published, /^\d{4}-\d{2}-\d{2}$/, post.slug)
})

test('6. Newsletter sign-ups are saved, not just acknowledged', () => {
  const footer = fs.readFileSync('src/components/Footer.jsx', 'utf8')
  assert.match(footer, /await subscribeToNewsletter\(email\)/)
  assert.match(footer, /setStatus\('error'\)/)
})
