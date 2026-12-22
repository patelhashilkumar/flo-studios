import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import {
  __setSupabaseClientForTests,
  createInquiry,
  createJobApplication,
  deleteJob,
  deleteSubmission,
  getAdminSession,
  getJobs,
  getResumeSignedUrl,
  getSubmissions,
  INQUIRY_STATUSES,
  isAuthorizedAdminUser,
  JOB_APPLICATION_STATUSES,
  saveJob,
  signInAdmin,
  updateSubmission
} from '../src/services/supabaseService.js'
import { toCsv } from '../src/pages/admin/exportSubmissions.js'
import { getSupabaseCredentials } from '../src/lib/supabase.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')

const OWNER = { id: 'user-owner', email: 'hashilisbest@gmail.com', app_metadata: { role: 'studio_admin' } }

/** A signed-in admin whose database answers every request with `answer`, and records what was asked */
function fakeDatabase(answer, { user = OWNER } = {}) {
  const calls = []
  const request = (table) => {
    const call = { table }
    calls.push(call)
    const chain = new Proxy({}, {
      get(_, step) {
        if (step === 'then') return (done, fail) => Promise.resolve(answer(call)).then(done, fail)
        return (...args) => { call[step] = args; return chain }
      },
    })
    return chain
  }
  __setSupabaseClientForTests({
    auth: { getSession: async () => ({ data: { session: { user } }, error: null }) },
    from: request,
    storage: { from: (bucket) => request(`storage:${bucket}`) },
  })
  return calls
}

test('1. Admin authentication & authorization rejects user_metadata spoofing and unauthorized users', async () => {
  // Authorization checks on user objects
  assert.equal(isAuthorizedAdminUser(null), false)
  assert.equal(isAuthorizedAdminUser({ email: 'theflostudios0@gmail.com' }), false, 'Missing user.id must be rejected')
  assert.equal(
    isAuthorizedAdminUser({
      id: 'user-anon',
      email: 'theflostudios0@gmail.com',
      is_anonymous: true,
      app_metadata: { role: 'studio_admin' }
    }),
    false,
    'Anonymous sessions must never be authorized as admin'
  )
  assert.equal(
    isAuthorizedAdminUser({
      id: 'user-spoof',
      email: 'attacker@example.com',
      user_metadata: { role: 'studio_admin', is_admin: true },
      app_metadata: {}
    }),
    false,
    'Client-editable user_metadata must never grant admin authorization'
  )
  assert.equal(
    isAuthorizedAdminUser({
      id: 'user-regular',
      email: 'visitor@example.com',
      app_metadata: { role: 'authenticated' }
    }),
    false,
    'Authenticated user without admin role must be rejected'
  )
  assert.equal(
    isAuthorizedAdminUser({
      id: 'user-owner',
      email: 'Hashilisbest@gmail.com',
      app_metadata: { role: 'studio_admin' }
    }),
    true,
    'The owner account with the admin role is authorized'
  )
  assert.equal(
    isAuthorizedAdminUser({
      id: 'user-owner',
      email: 'hashilisbest@gmail.com',
      app_metadata: {}
    }),
    false,
    'The owner address without the role is not enough'
  )
  for (const email of ['theflostudios0@gmail.com', 'admin@flostudios.com', 'ops@example.com', '']) {
    assert.equal(
      isAuthorizedAdminUser({ id: 'user-other', email, app_metadata: { role: 'studio_admin', is_admin: true } }),
      false,
      `${email || 'An account without an address'} must not get in, even with the admin role`
    )
  }

  // Verify signInAdmin rejects authenticated non-admin users and signs them out
  let signedOut = false
  let sentPassword
  __setSupabaseClientForTests({
    auth: {
      async signInWithPassword({ password }) {
        sentPassword = password
        return {
          data: {
            session: {
              user: {
                id: 'user-normal-123',
                email: 'randomuser@example.com',
                app_metadata: {}
              }
            }
          },
          error: null
        }
      },
      async getSession() {
        return {
          data: {
            session: {
              user: {
                id: 'user-normal-123',
                email: 'randomuser@example.com',
                app_metadata: {}
              }
            }
          },
          error: null
        }
      },
      async signOut() {
        signedOut = true
        return { error: null }
      }
    },
    from() {
      throw new Error('Database should not be queried for unauthorized user')
    },
    storage: {
      from() {
        throw new Error('Storage should not be queried for unauthorized user')
      }
    }
  })

  await signInAdmin('randomuser@example.com', ' spaced ')
  assert.equal(sentPassword, ' spaced ', 'a password is sent exactly as typed')

  const loginRes = await signInAdmin('randomuser@example.com', 'validPass123')
  assert.ok(loginRes.error, 'signInAdmin must return an error for non-admin authenticated user')
  assert.equal(signedOut, true, 'signInAdmin must sign out unauthorized authenticated user')

  const sessionRes = await getAdminSession()
  assert.equal(sessionRes.session, null, 'getAdminSession must return null session for unauthorized user')
  for (const action of [getSubmissions, getJobs, () => getResumeSignedUrl('cv.pdf'), () => deleteJob('sdr'), () => updateSubmission({ type: 'message', id: '1' }, { starred: true })]) {
    await assert.rejects(action, /sign in again/)
  }

  __setSupabaseClientForTests(undefined)
})

test('2. Supabase client config has no hardcoded project URL or key when env vars are unset', () => {
  const prevUrl = process.env.VITE_SUPABASE_URL
  const prevNextUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const prevKey = process.env.VITE_SUPABASE_ANON_KEY
  const prevPubKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  const prevNextKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  try {
    process.env.VITE_SUPABASE_URL = ''
    process.env.NEXT_PUBLIC_SUPABASE_URL = ''
    process.env.VITE_SUPABASE_ANON_KEY = ''
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY = ''
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = ''

    const creds = getSupabaseCredentials()
    assert.equal(creds.url, '', 'URL must be empty when env vars are empty')
    assert.equal(creds.anonKey, '', 'Anon key must be empty when env vars are empty')
  } finally {
    if (prevUrl === undefined) delete process.env.VITE_SUPABASE_URL
    else process.env.VITE_SUPABASE_URL = prevUrl
    if (prevNextUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL
    else process.env.NEXT_PUBLIC_SUPABASE_URL = prevNextUrl
    if (prevKey === undefined) delete process.env.VITE_SUPABASE_ANON_KEY
    else process.env.VITE_SUPABASE_ANON_KEY = prevKey
    if (prevPubKey === undefined) delete process.env.VITE_SUPABASE_PUBLISHABLE_KEY
    else process.env.VITE_SUPABASE_PUBLISHABLE_KEY = prevPubKey
    if (prevNextKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevNextKey
  }
})

test('3. SQL migration and schema enforce studio admin authorization and forbid anon read/update/delete', () => {
  const migrationSql = fs.readFileSync(
    path.join(repoRoot, 'supabase/migrations/20261013000000_harden_rls_and_admin_auth.sql'),
    'utf8'
  )
  const schemaSql = fs.readFileSync(path.join(repoRoot, 'supabase/schema.sql'), 'utf8')

  for (const sql of [migrationSql, schemaSql]) {
    assert.match(sql, /create or replace function public\.is_studio_admin\(\)/i)
    assert.doesNotMatch(
      sql,
      /for\s+(update|delete)\s+to\s+anon/i,
      'SQL must never grant UPDATE or DELETE to anon on any table or storage bucket'
    )
    assert.doesNotMatch(
      sql,
      /on\s+(public\.contact_inquiries|public\.job_applications|storage\.objects)\s+for\s+select\s+to\s+anon/i,
      'SQL must never grant SELECT to anon on contact_inquiries, job_applications, or storage.objects'
    )
    assert.match(
      sql,
      /on\s+public\.job_postings\s+for\s+select\s+to\s+anon,\s*authenticated\s+using\s*\(\s*status\s*=\s*'active'\s+or\s+\(select public\.is_studio_admin\(\)\)\s*\)/i
    )
    assert.match(sql, /using\s*\(\s*\(select public\.is_studio_admin\(\)\)\s*\)/i)
  }
})

test('4. Public forms report a failed save, and never upload twice or save half an application', async (t) => {
  t.after(() => __setSupabaseClientForTests(undefined))
  const resume = { name: 'my cv.pdf', size: 204800 }
  const application = { jobId: 'sdr', role: 'Sales', name: ' Alex ', email: 'alex@example.com', notes: 'Hello' }

  let calls = fakeDatabase(() => ({ error: new Error('network timeout') }))
  await assert.rejects(createInquiry({ name: 'Jane', email: 'jane@startup.io', message: 'Hi' }), /network timeout/)
  assert.equal(calls.length, 1)

  calls = fakeDatabase(() => ({ error: new Error('upload failed') }))
  await assert.rejects(createJobApplication(application, resume), /upload failed/)
  assert.deepEqual(calls.map((call) => call.table), ['storage:resumes'], 'no application without its resume')

  calls = fakeDatabase(() => ({ data: null, error: null }))
  await createJobApplication(application, resume)
  const [row] = calls[1].insert[0]
  assert.equal(row.name, 'Alex')
  assert.match(row.resume_path, /^resumes_sdr\/\d+_my_cv\.pdf$/)
  assert.equal(calls[1].select, undefined, 'visitors may not read rows back')
})

test('5. Admin changes fail loudly when the database refuses or quietly changes nothing', async (t) => {
  t.after(() => __setSupabaseClientForTests(undefined))
  const item = { type: 'job', id: '1', resumePath: 'resumes_sdr/cv.pdf' }
  const actions = {
    update: () => updateSubmission(item, { status: 'offer' }),
    remove: () => deleteSubmission(item),
    saveJob: () => saveJob({ id: 'a', title: 'A' }, null, 1),
    deleteJob: () => deleteJob('a'),
  }
  for (const [name, action] of Object.entries(actions)) {
    fakeDatabase(() => ({ data: null, error: new Error('row-level security') }))
    await assert.rejects(action, /row-level security/, `${name} refused`)
    fakeDatabase(() => ({ data: [], error: null }))
    await assert.rejects(action, /did not change anything/, `${name} matched no row`)
    fakeDatabase(() => ({ data: [{ id: '1' }], error: null }))
    await action()
  }
  fakeDatabase(() => ({ data: null, error: new Error('offline') }))
  await assert.rejects(getSubmissions, /offline/, 'a failed load must not look like an empty inbox')
})

test('6. Editing a job keeps its position and every field the editor does not show', async (t) => {
  t.after(() => __setSupabaseClientForTests(undefined))
  const calls = fakeDatabase(() => ({ data: [{ id: 'sdr' }], error: null }))
  const existing = { id: 'sdr', slug: 'sales', displayOrder: 3, compensationItems: [{ label: 'a' }], compensationTerms: 'terms', whatSuccessLooksLike: 'success', thrivePoints: ['b'], aboutCompany: 'us', formConfig: { experienceLabel: 'x' } }
  await saveJob({ id: 'sdr', title: 'New title' }, existing, 9)
  const [row] = calls[0].upsert[0]
  assert.deepEqual(
    [row.title, row.slug, row.display_order, row.compensation_items, row.compensation_terms, row.what_success_looks_like, row.thrive_points, row.about_company, row.form_config],
    ['New title', 'sales', 3, [{ label: 'a' }], 'terms', 'success', ['b'], 'us', { experienceLabel: 'x' }]
  )
  await saveJob({ id: 'new', title: 'Video Editor!' }, null, 9)
  const [added] = calls[1].upsert[0]
  assert.deepEqual([added.display_order, added.slug], [9, 'video-editor'], 'a new job goes last')
})

test('7. The statuses offered in the admin page are exactly the ones the database accepts', () => {
  const schema = fs.readFileSync(path.join(repoRoot, 'supabase/schema.sql'), 'utf8')
  const allowed = (table) => schema.split(`public.${table} (`)[1].match(/status in \(([^)]*)\)/)[1].match(/\w+/g)
  assert.deepEqual(allowed('contact_inquiries'), INQUIRY_STATUSES)
  assert.deepEqual(allowed('job_applications'), JOB_APPLICATION_STATUSES)
})

test('exported spreadsheets cannot run formulas typed in by a visitor', () => {
  const [, row] = toCsv([{ type: 'message', id: '1', createdAt: '2026-01-01', name: '=HYPERLINK("x")', message: 'a\nb' }]).split('\n')
  assert.ok(row.includes(`"'=HYPERLINK(""x"")"`))
  assert.ok(row.endsWith('"a b"'))
})

test('8. Homepage featured-work video preview condition and reduced-motion safeguards', () => {
  const workSectionCode = fs.readFileSync(
    path.join(repoRoot, 'src/components/WorkSection.jsx'),
    'utf8'
  )
  assert.match(
    workSectionCode,
    /function hasWorkItemVideo\(item\)\s*\{\s*return Boolean\(item && \(item\.videoWebm \|\| item\.videoMp4 \|\| item\.video\)\)/,
    'WorkSection must check videoWebm and videoMp4 in hasWorkItemVideo'
  )
  assert.doesNotMatch(
    workSectionCode,
    /if\s*\(\s*item\.video\s*&&\s*videoRef\.current\s*\)/,
    'WorkSection must not gate hover playback solely on undefined item.video'
  )

  const aboutPageCode = fs.readFileSync(path.join(repoRoot, 'src/pages/AboutPage.jsx'), 'utf8')
  assert.doesNotMatch(
    aboutPageCode,
    /setTimeout\(\(\)\s*=>\s*frame/,
    'AboutPage must not run a 400ms setTimeout polling loop under prefers-reduced-motion'
  )
  assert.doesNotMatch(
    aboutPageCode,
    /clearTimeout\(raf\)/,
    'AboutPage must not pass requestAnimationFrame IDs to clearTimeout'
  )
  assert.match(
    aboutPageCode,
    /if\s*\(\s*!still\s*\)\s*\{[\s\S]*?requestAnimationFrame\(frame\)/,
    'AboutPage must only start continuous RAF loop when reduced motion is not active'
  )

  const smoothScrollCode = fs.readFileSync(
    path.join(repoRoot, 'src/components/SmoothScroll.jsx'),
    'utf8'
  )
  assert.match(
    smoothScrollCode,
    /prefersReducedMotion\(\)/,
    'SmoothScroll must respect prefers-reduced-motion: reduce'
  )
})
