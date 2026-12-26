import { test as base, expect } from '@playwright/test'

const PAGES = ['/', '/work', '/services', '/about', '/latest', '/latest/the-clarity-tax', '/careers', '/contact', '/london', '/work/abstruct', '/work/drone-sim', '/work/c4future', '/work/ember-salt', '/work/relay', '/work/peak-club', '/work/apple-motion', '/work/blitzit-motion', '/work/sv-showreel', '/privacy', '/terms', '/admin']

// Every test fails if the page throws, and no request may leave for the real services
const test = base.extend({
  // Playwright passes the fixture on through `run`
  saved: [async ({ page }, run) => {
    const errors = []
    const saved = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.hostname === 'localhost') {
        return url.pathname.startsWith('/_vercel/') ? route.fulfill({ contentType: 'text/javascript', body: '' }) : route.continue()
      }
      if (url.hostname === 'browser-tests.supabase.co' && request.method() === 'POST') {
        saved.push({ table: url.pathname.split('/').pop(), rows: request.postDataJSON() })
        return route.fulfill({ status: 201, body: '' })
      }
      if (url.hostname === 'browser-tests.supabase.co') return route.fulfill({ json: [] })
      return url.protocol.startsWith('http') ? route.abort() : route.continue()
    })
    await run(saved)
    expect(errors, 'uncaught errors on the page').toEqual([])
    await expect(page.getByText('Something went wrong')).toHaveCount(0)
  }, { auto: true }],
})

for (const [name, width, height] of [['phone', 375, 812], ['desktop', 1280, 800]]) {
  test.describe(name, () => {
    test.use({ viewport: { width, height } })
    for (const url of PAGES) {
      test(`${url} loads, fits the screen and does not jump`, async ({ page }) => {
        await page.addInitScript(() => {
          window.shift = 0
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.shift += entry.value
          }).observe({ type: 'layout-shift', buffered: true })
        })
        await page.goto(url)
        await expect(page.locator('h1')).toHaveCount(1)
        await page.waitForTimeout(800)
        const result = await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
            window.scrollTo({ top: y, behavior: 'instant' })
            await new Promise((done) => setTimeout(done, 60))
          }
          await new Promise((done) => setTimeout(done, 500))
          return {
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            broken: [...document.images].filter((image) => image.complete && !image.naturalWidth && image.currentSrc).map((image) => image.currentSrc),
            shift: window.shift,
          }
        })
        expect(result.overflow, 'sideways scrolling').toBeLessThanOrEqual(0)
        expect(result.broken, 'broken images').toEqual([])
        expect(result.shift, 'layout shift').toBeLessThan(0.1)
      })
    }
  })
}

test('project pages hold pictures and films back until they are needed', async ({ page }) => {
  const files = []
  page.on('request', (request) => files.push(new URL(request.url()).pathname))
  await page.goto('/work/ember-salt')
  await expect(page.locator('.ember-intro img')).toBeVisible()
  await page.waitForTimeout(800)
  expect(files.filter((file) => file.includes('dining-room')), 'a picture far down the page').toEqual([])
  expect(files.filter((file) => /(Relay|DroneSim|PeakClub)-/.test(file)), 'code for other projects').toEqual([])
  await page.locator('.ember-room').scrollIntoViewIfNeeded()
  await expect.poll(() => files.some((file) => file.includes('dining-room'))).toBe(true)
})

test('project pages are complete with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/work/relay')
  await expect(page.getByText('Summary of #product-team')).toBeVisible()
  await expect(page.locator('.px-in').first()).toHaveCSS('opacity', '1')
})

test('pointing at a dish brings it to the table', async ({ page }) => {
  await page.goto('/work/ember-salt')
  await page.getByRole('button', { name: /Olive oil cake/ }).focus()
  await expect(page.getByRole('img', { name: 'Olive oil cake' })).toHaveClass('is-served')
})

test('unknown addresses show the not found page', async ({ page }) => {
  await page.goto('/this-page-does-not-exist')
  await expect(page.getByRole('heading', { name: 'Page Not Found' })).toBeVisible()
})

test('a gallery project opens its case study, and going back works', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /View Peak Club/ }).dispatchEvent('click')
  await expect(page).toHaveURL('/work/peak-club')
  await page.goBack()
  await expect(page.getByRole('link', { name: /View Peak Club/ })).toBeAttached()
})

test('the division tabs swap the 3D stack', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Creator Division' }).click()
  await expect(page.getByRole('button', { name: /Sound design/ })).toBeVisible()
  await page.getByRole('button', { name: /Editing/ }).click()
  await expect(page.getByRole('button', { name: /Editing/ })).toHaveAttribute('aria-pressed', 'true')
})

test('newsletter sign-ups are saved', async ({ page, saved }) => {
  await page.goto('/terms')
  await page.getByRole('textbox', { name: 'Email address' }).fill('reader@example.com')
  await page.getByRole('button', { name: /Subscribe/ }).click()
  await expect(page.getByText('you’re on the list')).toBeVisible()
  expect(saved).toHaveLength(1)
  expect(saved[0].table).toBe('contact_inquiries')
  expect(saved[0].rows[0]).toMatchObject({ email: 'reader@example.com', service: 'Newsletter' })
})

test('a failed newsletter sign-up says so', async ({ page }) => {
  await page.route('**/rest/v1/contact_inquiries*', (route) => route.fulfill({ status: 500, json: { message: 'down' } }))
  await page.goto('/terms')
  await page.getByRole('textbox', { name: 'Email address' }).fill('reader@example.com')
  await page.getByRole('button', { name: /Subscribe/ }).click()
  await expect(page.getByText('didn’t go through')).toBeVisible()
})

test('the contact form saves an enquiry', async ({ page, saved }) => {
  await page.goto('/contact?mode=message')
  await page.getByLabel('Your Name *').fill('Test Visitor')
  await page.getByLabel('Email Address *').fill('visitor@example.com')
  await page.getByLabel('Your Message *').fill('We would like to talk about a new product.')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('button', { name: /message received/ })).toBeVisible({ timeout: 20_000 })
  expect(saved).toHaveLength(1)
  expect(saved[0].rows[0]).toMatchObject({ name: 'Test Visitor', email: 'visitor@example.com', status: 'new' })
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage })), 'no copy stays in the browser').not.toContain('visitor@example.com')
})

const jobRow = (id, order) => ({ id, slug: id, title: `Role ${id}`, tab_label: `Role ${id}`, division: 'Dev', status: 'active', display_order: order, badges: [], about_job: [], responsibilities: [], form_config: {} })

/** Signs in to a small fake database. `db.refuse` makes the security rules block every change. */
async function openAdmin(page) {
  const db = {
    contact_inquiries: [{ id: 'm1', name: 'Real Client', email: 'client@example.com', message: 'private message', status: 'new', starred: false, created_at: '2026-01-02' }],
    job_applications: [{ id: 'a1', name: 'Applicant', email: 'a@example.com', role_title: 'Role a', notes: 'hi', resume_path: 'r/cv.pdf', resume_name: 'cv.pdf', status: 'new', starred: false, created_at: '2026-01-01' }],
    job_postings: [jobRow('a', 1), jobRow('b', 2), jobRow('c', 3)],
    refuse: false,
    changes: [],
  }
  const user = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', email: 'hashilisbest@gmail.com', app_metadata: { role: 'studio_admin' }, user_metadata: {} }
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const expires = Math.floor(Date.now() / 1000) + 3600
  const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, exp: expires })}.signature`
  await page.route('**/auth/v1/**', (route) => route.fulfill({
    json: route.request().url().includes('/token') ? { access_token: token, refresh_token: 'refresh', token_type: 'bearer', expires_in: 3600, expires_at: expires, user } : user,
  }))
  await page.route('**/storage/v1/**', (route) => route.fulfill({ json: [] }))
  await page.route('**/rest/v1/**', (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const table = url.pathname.split('/').pop()
    if (request.method() === 'GET') return route.fulfill({ json: db[table] })
    // Real security rules answer an update or delete with an empty list, not an error
    if (db.refuse) return request.method() === 'POST' ? route.fulfill({ status: 403, json: { message: 'blocked by row-level security' } }) : route.fulfill({ json: [] })
    const id = url.searchParams.get('id')?.replace('eq.', '')
    const body = request.postDataJSON()
    db.changes.push({ method: request.method(), table, id, body })
    if (request.method() === 'DELETE') db[table] = db[table].filter((row) => row.id !== id)
    if (request.method() === 'PATCH') db[table] = db[table].map((row) => (row.id === id ? { ...row, ...body } : row))
    if (request.method() === 'POST') db[table] = [...db[table].filter((row) => row.id !== body[0].id), ...body].sort((x, y) => x.display_order - y.display_order)
    return route.fulfill({ json: [{ id: id ?? body[0].id }] })
  })
  page.on('dialog', (dialog) => dialog.accept())

  await page.goto('/admin')
  await page.locator('.admin-lock-input').first().fill('hashilisbest@gmail.com')
  await page.locator('.admin-lock-input--password').fill('not-a-real-password')
  await page.getByRole('button', { name: /Sign In/ }).click()
  await expect(page.getByText('Real Client')).toBeVisible()
  return db
}

test('an admin can sign in, publish a job, and edit one without moving it', async ({ page }) => {
  const db = await openAdmin(page)
  await page.getByRole('tab', { name: /Manage Jobs/ }).click()
  await page.getByRole('button', { name: /Add .*Job/ }).first().click()
  await page.getByPlaceholder('e.g. Senior Product Designer').fill('Test Engineer')
  await page.getByPlaceholder(/Prospect List/).fill('Build: Ship features\nReview code')
  await page.getByRole('button', { name: 'Publish Job Opening' }).click()
  await expect(page.getByText('New job created and published')).toBeVisible()
  await expect(page.getByText('Edit Job Opening')).toHaveCount(0)
  expect(db.changes[0].body[0]).toMatchObject({ title: 'Test Engineer', status: 'active', display_order: 4 })

  await page.getByRole('button', { name: /Edit Job/ }).nth(2).click()
  await page.getByRole('button', { name: /Save|Update/ }).last().click()
  await expect(page.getByText('Job updated')).toBeVisible()
  expect(db.changes[1].body[0]).toMatchObject({ id: 'c', display_order: 3 })
})

test('the admin page says so when the database refuses, and changes nothing on screen', async ({ page }) => {
  const db = await openAdmin(page)
  db.refuse = true
  const failure = page.getByRole('alert')
  await page.locator('.admin-card__status-pill').first().selectOption('archived')
  await expect(failure).toContainText('Could not save that change')
  await expect(page.locator('.admin-card__status-pill').first()).toHaveValue('new')
  await page.locator('.admin-card__action-btn--delete').first().click()
  await expect(failure).toContainText('Could not delete that submission')
  await expect(page.locator('.admin-card')).toHaveCount(2)

  await page.getByRole('tab', { name: /Manage Jobs/ }).click()
  await page.locator('.admin-job-card__actions .admin-action-pill--danger').first().click()
  await expect(failure).toContainText('Could not delete that job')
  await expect(page.locator('.admin-job-card')).toHaveCount(3)
  await page.getByRole('button', { name: /Edit Job/ }).first().click()
  await page.getByRole('button', { name: /Save|Update/ }).last().click()
  await expect(failure).toContainText('Could not save that job')
  await expect(page.getByText('Edit Job Opening')).toBeVisible()
})

test('admin changes are saved, deleted entries stay gone, and nothing is left after signing out', async ({ page }) => {
  const db = await openAdmin(page)
  for (const view of ['Table', 'Cards']) {
    await page.getByRole('button', { name: view, exact: true }).click()
    await page.locator('.admin-card__star').first().click()
    await expect(page.locator('.admin-card__star--active')).toHaveCount(view === 'Table' ? 1 : 0)
  }
  await page.locator('.admin-card__status-pill').first().selectOption('contacted')
  await expect.poll(() => db.contact_inquiries[0].status).toBe('contacted')
  await page.locator('.admin-card__action-btn--delete').first().click()
  await expect(page.locator('.admin-card')).toHaveCount(1)

  db.job_applications = [] // deleted somewhere else
  await page.getByRole('button', { name: /Refresh/ }).click()
  await expect(page.locator('.admin-card')).toHaveCount(0)

  await page.getByRole('button', { name: /Sign Out/ }).click()
  await expect(page.locator('.admin-lock-input').first()).toBeVisible()
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toMatch(/client@example|private message|applicant/i)
})

test('copies of enquiries left by older versions are removed', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('FLO_STUDIOS_SUBMISSIONS_V1', '[{"name":"Old copy"}]'))
  await page.goto('/terms')
  await expect(page.locator('h1')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('FLO_STUDIOS_SUBMISSIONS_V1'))).toBeNull()
})

test('Careers says so when every role is closed', async ({ page }) => {
  await page.goto('/careers')
  await expect(page.getByRole('heading', { name: 'No open roles right now' })).toBeVisible()
  await expect(page.locator('#application-form')).toHaveCount(0)
})

test('scrolling straight after opening a page is not undone', async ({ page }) => {
  await page.goto('/about')
  await page.mouse.wheel(0, 900)
  await page.waitForTimeout(400)
  await page.locator('.global-nav-large').getByRole('link', { name: 'Services' }).dispatchEvent('click')
  await expect(page.locator('.services-page')).toBeVisible()
  expect(await page.evaluate(() => window.scrollY), 'a new page opens at the top').toBeLessThan(5)
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }))
  await page.waitForTimeout(500)
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
})

test('someone can apply for a job, and the database library loads only then', async ({ page, saved }) => {
  const scripts = []
  page.on('request', (request) => scripts.push(request.url()))
  await page.route('**/storage/v1/object/resumes/**', (route) => route.fulfill({ json: { Id: '1', Key: 'resumes/cv.pdf', path: 'cv.pdf' } }))
  await page.route('**/rest/v1/job_postings*', (route) => route.fulfill({ json: [jobRow('editor', 1)] }))
  await page.goto('/careers')
  await expect(page.getByRole('heading', { name: /Role editor/ }).first()).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(scripts.filter((url) => /supabase-[\w-]+\.js/.test(url)), 'loaded before anyone applies').toEqual([])

  await page.locator('#careers-name').fill('Test Applicant')
  await page.locator('#careers-email').fill('applicant@example.com')
  await page.locator('#careers-region').selectOption({ index: 1 })
  await page.locator('#careers-experience').selectOption({ index: 1 })
  await page.locator('#careers-resume').setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') })
  await page.locator('#careers-notes').fill('Five years of relevant experience.')
  await page.locator('#careers-terms').check()
  await page.getByRole('button', { name: /Submit Application/ }).click()
  await expect(page.getByText('Thank you! Your application')).toBeVisible()
  const application = saved.find((request) => request.table === 'job_applications')
  expect([application.rows].flat()[0]).toMatchObject({ name: 'Test Applicant', email: 'applicant@example.com' })
})

test('videos use the smallest format the browser can play', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => page.locator('.hero video').first().evaluate((video) => video.currentSrc)).toContain('/videos/apple-av1.webm')
  await page.goto('/work')
  const video = page.locator('.media-video').first()
  await video.scrollIntoViewIfNeeded()
  await expect.poll(() => video.evaluate((element) => element.currentSrc)).toContain('-av1.webm')
  await expect.poll(() => video.evaluate((element) => element.currentTime)).toBeGreaterThan(0)
})

test('the menu highlight slides between buttons', async ({ page }) => {
  await page.goto('/work')
  const tabs = page.getByRole('tablist', { name: 'Filter work by category' }).getByRole('tab')
  await tabs.nth(2).click()
  await expect(tabs.nth(2).locator('.bead')).toHaveCount(1)
  expect(await tabs.nth(2).locator('.bead').evaluate((bead) => bead.getAnimations().length)).toBe(1)
  await expect(tabs.first().locator('.bead')).toHaveCount(0)
})
