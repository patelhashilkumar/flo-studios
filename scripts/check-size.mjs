// Fails when a page starts downloading noticeably more code than it does today.
// Counts what each built page asks for up front, compressed. Raise a limit only on purpose.
import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

const LIMITS_KB = { '/': 200, '/work': 140, '/services': 160, '/about': 145, '/latest': 140, '/careers': 145, '/contact': 140, '/work/peak-club': 155, '/work/drone-sim': 155, '/work/relay': 155 }
const dist = path.resolve('dist')
let failed = false

for (const [route, limit] of Object.entries(LIMITS_KB)) {
  const html = fs.readFileSync(path.join(dist, route, 'index.html'), 'utf8')
  const files = new Set(html.match(/\/assets\/[\w.-]+\.(?:js|css)/g))
  const size = [...files].reduce((sum, file) => sum + gzipSync(fs.readFileSync(path.join(dist, file))).length, 0) / 1024
  const over = size > limit
  failed ||= over
  console.log(`${over ? 'TOO BIG' : 'ok     '} ${route.padEnd(16)} ${size.toFixed(0)} KB of ${limit} KB`)
}
process.exit(failed ? 1 : 0)
