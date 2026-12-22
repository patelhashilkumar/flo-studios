import { test as base, expect } from '@playwright/test'

const PAGES = ['/', '/work', '/services', '/about', '/latest', '/latest/the-clarity-tax', '/careers', '/contact', '/london', '/work/abstruct', '/work/peak-club', '/work/relay', '/privacy', '/terms', '/admin']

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
  await page.getByPlaceholder('Your Full Name').fill('Test Visitor')
  await page.getByPlaceholder('name@company.com').fill('visitor@example.com')
  await page.getByPlaceholder(/A big idea/).fill('We would like to talk about a new product.')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('button', { name: /message received/ })).toBeVisible({ timeout: 20_000 })
  expect(saved).toHaveLength(1)
  expect(saved[0].rows[0]).toMatchObject({ name: 'Test Visitor', email: 'visitor@example.com', status: 'new' })
})

test('an admin can sign in and publish a job', async ({ page, saved }) => {
  const user = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', email: 'hashilisbest@gmail.com', app_metadata: { role: 'studio_admin' }, user_metadata: {} }
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const expires = Math.floor(Date.now() / 1000) + 3600
  const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, exp: expires })}.signature`
  await page.route('**/auth/v1/token*', (route) => route.fulfill({
    json: { access_token: token, refresh_token: 'refresh', token_type: 'bearer', expires_in: 3600, expires_at: expires, user },
  }))
  await page.route('**/auth/v1/user*', (route) => route.fulfill({ json: user }))

  await page.goto('/admin')
  await page.locator('.admin-lock-input').first().fill('hashilisbest@gmail.com')
  await page.locator('.admin-lock-input--password').fill('not-a-real-password')
  await page.getByRole('button', { name: /Sign In/ }).click()
  await page.getByRole('tab', { name: /Manage Jobs/ }).click()
  await page.getByRole('button', { name: /Add .*Job/ }).first().click()

  await page.getByPlaceholder('e.g. Senior Product Designer').fill('Test Engineer')
  await page.getByPlaceholder(/Prospect List/).fill('Build: Ship features\nReview code')
  await page.getByRole('button', { name: 'Publish Job Opening' }).click()
  await expect(page.getByText('New job created and published')).toBeVisible()
  await expect(page.getByText('Edit Job Opening')).toHaveCount(0)

  const job = saved.find((request) => request.table === 'job_postings')
  expect([job.rows].flat()[0]).toMatchObject({ title: 'Test Engineer', status: 'active' })
})

test('someone can apply for a job, and the database library loads only then', async ({ page, saved }) => {
  const scripts = []
  page.on('request', (request) => scripts.push(request.url()))
  await page.route('**/storage/v1/object/resumes/**', (route) => route.fulfill({ json: { Id: '1', Key: 'resumes/cv.pdf', path: 'cv.pdf' } }))
  await page.goto('/careers')
  await expect(page.locator('h1')).toBeVisible()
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
