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
