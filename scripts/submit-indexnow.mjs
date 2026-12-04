import fs from 'node:fs'
import path from 'node:path'

const HOST = 'www.flostudio.co'
const KEY = 'flo2026studioindexnowkey8842'
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`
const SITEMAP_PATH = path.resolve('public/sitemap.xml')

async function main() {
  const sitemap = fs.readFileSync(SITEMAP_PATH, 'utf8')
  const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  })

  console.log(`IndexNow response: HTTP ${res.status} (${urlList.length} URLs submitted)`)
  if (!res.ok) {
    const text = await res.text()
    console.error(text)
    process.exit(1)
  }
}

main()
