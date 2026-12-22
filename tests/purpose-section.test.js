import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const jsx = fs.readFileSync(path.resolve('src/components/PurposeSection.jsx'), 'utf8')
const css = fs.readFileSync(path.resolve('src/components/PurposeSection.css'), 'utf8')

test('1. PurposeSection keeps the approved copy', () => {
  assert.match(jsx, />Our Purpose<\/h2>/)
  assert.ok(jsx.includes("['Idea', 'to', 'Outcome.']"))
  for (const sentence of [
    'Most good ideas die in the space between vision and execution. We built Flo to close that gap.',
    'Whether we’re building a product or growing a channel, the same team stays with the work from the first idea to the moment it lives in the world.',
    'That means owning every stage with the same team: the instinct for what holds attention, the clarity for where you actually stand, the craft to execute across disciplines, and the ownership to stay until it performs. We measure success by what ships and what grows, not by what gets delivered and left behind.',
  ]) assert.ok(jsx.includes(sentence), sentence)
  assert.match(jsx, /to="\/about"/)
  assert.match(jsx, /Learn more about our studio/)
})

test('2. The headline is one accessible heading that still reads without motion', () => {
  assert.equal((jsx.match(/<h3/g) || []).length, 1)
  assert.match(jsx, /className="sr-only">\{HEADLINE\.join\(' '\)\}/)
  assert.match(jsx, /prefers-reduced-motion/)
  assert.doesNotMatch(css, /\.purpose__char[^}]*opacity:\s*0/, 'letters must not depend on JavaScript to appear')
})

test('3. PurposeSection keeps the grey headline and the site type pairing', () => {
  assert.match(css, /\.purpose__headline \{[^}]*color: #b0b0b4/)
  assert.doesNotMatch(jsx, /color:/, 'the headline must stay grey, without a colour animation')
  assert.match(css, /\.purpose__word--serif[\s\S]*?--font-serif/)
  assert.match(css, /\.purpose__word--sans \{[^}]*--font-manrope/)
  assert.match(css, /\.purpose__word--italic \{ font-style: italic/)
  assert.match(css, /\.purpose__lead[\s\S]*?--font-manrope/)
  assert.ok(!css.toLowerCase().includes('panchang'))
})
