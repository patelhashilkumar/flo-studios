import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const repoRoot = path.join(__dirname, '..')

test('1. Video preload optimization prevents massive multi-megabyte payload on initial load', () => {
  const casementCode = fs.readFileSync(path.join(repoRoot, 'src/components/CasementGrid.jsx'), 'utf8')
  const heroCode = fs.readFileSync(path.join(repoRoot, 'src/components/Hero.jsx'), 'utf8')

  // TileVideo in CasementGrid must use preload="none" to prevent downloading 10+ MB of below-the-fold videos
  assert.match(
    casementCode,
    /<video[\s\S]*?preload="none"/,
    'CasementGrid TileVideo must use preload="none" to prevent streaming videos on initial load'
  )

  // Hero video must not use preload="auto" as default
  assert.match(
    heroCode,
    /return\s+['"]metadata['"]/,
    'Hero video default preload strategy should be "metadata" to avoid full video buffering on load'
  )
})

test('2. The 3D journey loads on approach, without the React 3D helper libraries', () => {
  const section = fs.readFileSync(path.join(repoRoot, 'src/WorkflowSection.jsx'), 'utf8')
  const scene = fs.readFileSync(path.join(repoRoot, 'src/journeyScene.js'), 'utf8')
  const { dependencies } = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'))

  assert.match(section, /import\('\.\/journeyScene'\)/, 'the scene must be a separate download')
  assert.match(section, /IntersectionObserver/)
  assert.ok(!/from 'three'/.test(section), 'the section itself must stay light')
  assert.ok(!/import \* as/.test(scene), 'named imports let the build drop unused 3D code')
  assert.match(scene, /compileAsync/)
  assert.match(scene, /InstancedMesh/)
  assert.ok(!Object.keys(dependencies).some((name) => name.startsWith('@react-three')))
})

test('3. Font loading does not block initial render', () => {
  const html = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8')

  // Must not have render-blocking api.fontshare.com stylesheet link
  assert.ok(
    !html.includes('href="https://api.fontshare.com/v2/css?'),
    'index.html should not include render-blocking fontshare CSS links'
  )

  // All fonts are self-hosted, so no third-party font requests are needed
  const css = fs.readFileSync(path.join(repoRoot, 'src/styles/global.css'), 'utf8')
  assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(html + css), 'Fonts must be self-hosted')
  const fontUrls = [...(html + css).matchAll(/\/fonts\/[\w-]+\.woff2/g)].map((m) => m[0])
  assert.ok(fontUrls.some((u) => u.includes('Inter')) && fontUrls.some((u) => u.includes('Manrope')))
  for (const url of fontUrls) assert.ok(fs.existsSync(path.join(repoRoot, 'public', url)), `${url} must exist`)
})

test('4. Accessibility fixes: no prohibited ARIA attributes, compliant contrast, captions track', () => {
  const purposeCode = fs.readFileSync(path.join(repoRoot, 'src/components/PurposeSection.jsx'), 'utf8')
  const spotlightCss = fs.readFileSync(path.join(repoRoot, 'src/components/HomeServicesSpotlight.css'), 'utf8')
  const heroCode = fs.readFileSync(path.join(repoRoot, 'src/components/Hero.jsx'), 'utf8')

  // PurposeSection must not place aria-label on generic div without ARIA role
  assert.ok(
    !/<div[^>]*className="purpose__title[^>]*aria-label=/.test(purposeCode),
    'PurposeSection must not use prohibited aria-label on generic div'
  )

  // Spotlight label contrast: color must be #52525b or darker
  assert.match(
    spotlightCss,
    /\.home-spotlight__stat-lbl[\s\S]*?color:\s*#52525b/,
    'home-spotlight__stat-lbl must use accessible #52525b color for contrast compliance'
  )

  // Hero video should include track element for captions
  assert.match(
    heroCode,
    /<track\s+kind=['"]captions['"]/,
    'Hero video should include captions track for accessibility compliance'
  )
})

test('5. Agent Discoverability: valid llms.txt and ai-catalog.json manifests exist', () => {
  const llmsPath = path.join(repoRoot, 'public/llms.txt')
  const catalogPath = path.join(repoRoot, 'public/ai-catalog.json')
  const ardPath = path.join(repoRoot, 'public/.well-known/ard.json')
  const robotsPath = path.join(repoRoot, 'public/robots.txt')

  // 1. llms.txt must exist and have H1 header and markdown links
  assert.ok(fs.existsSync(llmsPath), 'public/llms.txt must exist')
  const llmsContent = fs.readFileSync(llmsPath, 'utf8')
  assert.match(llmsContent, /^#\s+[^\n]+/m, 'llms.txt must start with H1 header (# Title)')
  assert.match(llmsContent, /\[[^\]]+\]\(https?:\/\/[^)]+\)/, 'llms.txt must contain markdown links')

  // 2. ai-catalog.json must be valid JSON with specVersion and entries array
  assert.ok(fs.existsSync(catalogPath), 'public/ai-catalog.json must exist')
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
  assert.equal(catalog.specVersion, '1.0', 'ai-catalog.json must specify specVersion 1.0')
  assert.ok(Array.isArray(catalog.entries), 'ai-catalog.json must contain entries array')
  assert.ok(catalog.entries.length > 0, 'ai-catalog.json must have at least one entry')

  // 3. .well-known/ard.json must exist
  assert.ok(fs.existsSync(ardPath), 'public/.well-known/ard.json must exist')

  // 4. robots.txt must advertise Agentmap
  const robots = fs.readFileSync(robotsPath, 'utf8')
  assert.match(robots, /Agentmap:\s*https?:\/\//, 'robots.txt must advertise Agentmap')
})

test('6. Phones receive smaller hero videos and secondary pages skip the homepage bundle', async () => {
  const { MOTION_REELS } = await import('../src/data/motionReels.js')
  const size = (url) => fs.statSync(path.join(repoRoot, 'public', url)).size
  for (const reel of Object.values(MOTION_REELS)) {
    assert.ok(size(reel.av1) < size(reel.webm), `${reel.av1} must be smaller than the older format`)
    assert.ok(size(reel.webmMobile) < size(reel.webm), `${reel.webmMobile} must be smaller than desktop`)
    assert.ok(size(reel.mp4Mobile) < size(reel.mp4), `${reel.mp4Mobile} must be smaller than desktop`)
  }

  const appCode = fs.readFileSync(path.join(repoRoot, 'src/App.jsx'), 'utf8')
  assert.ok(!appCode.includes("from './pages/HomePage'"), 'App.jsx must not statically import HomePage')
})
