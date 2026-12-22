import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { pathToRegexp } from 'path-to-regexp'

const config = JSON.parse(fs.readFileSync(path.resolve('vercel.json'), 'utf8'))

test('1. Every vercel.json source pattern compiles, so deployments are not rejected', () => {
  for (const kind of ['redirects', 'rewrites', 'headers']) {
    for (const { source } of config[kind]) {
      assert.doesNotThrow(() => pathToRegexp(source), `${kind} source is invalid: ${source}`)
    }
  }
})

test('2. Dotfiles are blocked while .well-known stays reachable', () => {
  const rule = config.redirects.find((r) => r.source.includes('well-known'))
  const re = pathToRegexp(rule.source)
  assert.ok(re.test('/.env'))
  assert.ok(re.test('/.git/config'))
  assert.ok(!re.test('/.well-known/ard.json'))
})

test('3. Every app route is pre-rendered or rewritten, and unknown URLs fall through to 404.html', async () => {
  const { buildRoutes } = await import('../scripts/prerender.mjs')
  const prerendered = new Set(buildRoutes().map((r) => r.path))
  const rewrites = config.rewrites.map((r) => pathToRegexp(r.source))
  const served = (url) => prerendered.has(url) || rewrites.some((re) => re.test(url))

  const appSrc = fs.readFileSync(path.resolve('src/App.jsx'), 'utf8')
  const appPaths = [...appSrc.matchAll(/path="(\/[^":*]*)"/g)].map((m) => m[1])
  assert.ok(appPaths.length > 20)
  for (const url of appPaths) assert.ok(served(url), `${url} would return 404 on Vercel`)

  for (const url of ['/nope', '/work/nope', '/latest/nope']) assert.ok(!served(url), `${url} must return 404`)
})

test('the security policy only allows sites the pages really use', () => {
  const policy = fs.readFileSync(path.resolve('vercel.json'), 'utf8')
  assert.doesNotMatch(policy, /fontshare|googleapis|gstatic/)
  assert.match(policy, /frame-src 'self' https:\/\/cal\.com/)
})
