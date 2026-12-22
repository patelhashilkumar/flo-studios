import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { getPublicJobs, loadPublicJobs } from '../src/services/jobsFeed.js'
import { INITIAL_JOB_POSTINGS } from '../src/data/jobPostings.js'

function fakeStorage(start = {}) {
  const data = new Map(Object.entries(start))
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) }
}

test('visitors get the published roles and see when every role is closed', async (t) => {
  process.env.VITE_SUPABASE_URL = 'https://jobs.example/'
  process.env.VITE_SUPABASE_ANON_KEY = 'public-test-key'
  globalThis.localStorage = fakeStorage()
  t.after(() => {
    delete process.env.VITE_SUPABASE_URL
    delete process.env.VITE_SUPABASE_ANON_KEY
    delete globalThis.localStorage
  })
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json([{ id: 'editor', title: 'Video Editor', tab_label: 'Editor' }]))
  t.mock.method(console, 'warn', () => {})

  const jobs = await loadPublicJobs()
  const [url, options] = request.mock.calls[0].arguments
  assert.equal(url, 'https://jobs.example/rest/v1/job_postings?select=*&status=eq.active&order=display_order.asc,created_at.asc')
  assert.equal(options.headers.apikey, 'public-test-key')
  assert.equal(jobs[0].tabLabel, 'Editor')
  assert.equal(getPublicJobs()[0].id, 'editor', 'a returning visitor sees the last known roles straight away')

  for (const reply of [async () => new Response('no', { status: 500 }), async () => { throw new Error('offline') }]) {
    request.mock.mockImplementation(reply)
    assert.equal((await loadPublicJobs())[0].id, 'editor', 'a failed request keeps the last known roles')
  }
  request.mock.mockImplementation(async () => Response.json([]))
  assert.deepEqual(await loadPublicJobs(), [], 'closing every role must not bring back the built-in one')
  assert.deepEqual(getPublicJobs(), [])

  request.mock.mockImplementation(async () => { throw new Error('offline') })
  globalThis.localStorage = fakeStorage()
  assert.deepEqual(await loadPublicJobs(), INITIAL_JOB_POSTINGS, 'a first visit without a connection shows the built-in roles')
})

test('the Careers page never pulls in the database library up front', () => {
  for (const file of ['src/services/jobsFeed.js', 'src/lib/supabaseConfig.js', 'src/pages/CareersPage.jsx', 'src/pages/careers/ApplicationForm.jsx']) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /^import .*(supabase-js|supabaseService|adminStorage|lib\/supabase(\.js)?')/m, file)
  }
})
