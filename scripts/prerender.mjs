import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { DIVISIONS } from '../src/data/divisionsData.js'
import { CASE_STUDIES } from '../src/data/caseStudiesData.js'
import { BLOG_POSTS } from '../src/data/blogsData.js'
import { SOLUTION_LIST, TECH_STACK } from '../src/data/solutionsData.js'
import { PAGE_SEO, articleSeo, caseStudySeo, solutionSeo } from '../src/data/seo.js'

const DIST_DIR = path.resolve('dist')
const DOMAIN = 'https://www.flostudio.co'
const DEFAULT_OG_IMAGE = `${DOMAIN}/og-image.jpg`

const escHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const escAttr = (str = '') => escHtml(str).replace(/'/g, '&#39;')

function replaceTag(html, pattern, replacement) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html
}

// Source module behind each route, so its chunk can be preloaded alongside the entry
function pageModule(routePath) {
  const pages = {
    '/': 'HomePage',
    '/services': 'ServicesPage',
    '/work': 'WorkPage',
    '/work/abstruct': 'AbstructCaseStudy',
    '/about': 'AboutPage',
    '/latest': 'LatestPage',
    '/careers': 'CareersPage',
    '/contact': 'ContactPage',
    '/privacy': 'PrivacyPage',
    '/terms': 'TermsPage',
    '/404': 'NotFoundPage',
  }
  const page =
    pages[routePath] ||
    (routePath.startsWith('/work/') ? 'ProjectCaseStudy' : routePath.startsWith('/latest/') ? 'ArticlePage' : 'SolutionPage')
  return `src/pages/${page}.jsx`
}

// Each project page is its own download, so name it too and the browser fetches both together
const PROJECT_PAGES = {
  'drone-sim': 'DroneSim',
  c4future: 'C4Future',
  'ember-salt': 'EmberSalt',
  relay: 'Relay',
  'peak-club': 'PeakClub',
  'apple-motion': 'AppleMotion',
  'blitzit-motion': 'BlitzitMotion',
  'sv-showreel': 'SvShowreel',
}

export function preloadTags(manifest, routePath, html) {
  const files = new Set()
  const visit = (key) => {
    const chunk = manifest[key]
    if (!chunk || files.has(chunk.file)) return
    files.add(chunk.file)
    for (const css of chunk.css || []) files.add(css)
    for (const dep of chunk.imports || []) visit(dep)
  }
  const moduleKey = pageModule(routePath)
  if (!manifest[moduleKey]) throw new Error(`No built chunk for ${moduleKey} (${routePath})`)
  visit(moduleKey)
  const project = PROJECT_PAGES[routePath.replace('/work/', '')]
  if (project) {
    const projectKey = `src/pages/projects/${project}.jsx`
    if (!manifest[projectKey]) throw new Error(`No built chunk for ${projectKey} (${routePath})`)
    visit(projectKey)
  }
  return [...files]
    .filter((file) => !html.includes(`/${file}"`))
    .map((file) =>
      file.endsWith('.css')
        ? `    <link rel="stylesheet" crossorigin href="/${file}">\n`
        : `    <link rel="modulepreload" crossorigin href="/${file}">\n`
    )
    .join('')
}

function renderRouteHtml(template, route, manifest) {
  const canonical = `${DOMAIN}${route.path === '/' ? '/' : route.path}`
  const ogType = route.ogType || 'website'
  const ogImage = route.ogImage || DEFAULT_OG_IMAGE

  let html = template
  if (route.path !== '/') {
    html = html.replace(/<link\b[^>]*href="\/videos\/apple-thumb\.webp"[^>]*>/g, '')
  }
  html = replaceTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${escHtml(route.title)}</title>`)
  html = replaceTag(
    html,
    /<meta\s+name="title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="title" content="${escAttr(route.title)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escAttr(route.description)}" />`
  )
  html = replaceTag(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escAttr(canonical)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escAttr(ogType)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escAttr(canonical)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escAttr(route.title)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escAttr(route.description)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escAttr(ogImage)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:url" content="${escAttr(canonical)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escAttr(route.title)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escAttr(route.description)}" />`
  )
  html = replaceTag(
    html,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escAttr(ogImage)}" />`
  )

  if (route.schemaGraph) {
    const schemaTag = `    <script id="flo-route-schema" type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': route.schemaGraph,
    })}</script>\n  </head>`
    html = html.replace('</head>', schemaTag)
  }

  if (route.noindex) {
    html = replaceTag(html, /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, '<meta name="robots" content="noindex, nofollow" />')
    html = html.replace(/\s*<link\s+rel="canonical"[^>]*>/i, '')
  }

  html = html.replace('</head>', `${preloadTags(manifest, route.path, html)}  </head>`)

  // Populate #root with semantic static HTML for non-JS crawlers (replaced cleanly by React createRoot on hydration)
  html = html.replace('<div id="root"></div>', `<div id="root">${route.bodyHtml}</div>`)

  return html
}

export function buildRoutes() {
  const devDiv = DIVISIONS.find((d) => d.id === 'development') || DIVISIONS[0]
  const creatorDiv = DIVISIONS.find((d) => d.id === 'creator') || DIVISIONS[1]

  const navHtml = `<header><nav aria-label="Primary"><a href="/">Flo Studios</a> | <a href="/services">Services</a> | <a href="/digital-product-development">Product Engineering</a> | <a href="/ai-development">AI Engineering</a> | <a href="/mvp-development">MVP Development</a> | <a href="/london">London</a> | <a href="/usa">USA</a> | <a href="/work">Work</a> | <a href="/about">About</a> | <a href="/latest">Latest</a> | <a href="/contact">Contact</a></nav></header>`
  const stackHtml = TECH_STACK.map((g) => `<h3>${escHtml(g.group)}</h3><p>${g.items.map(escHtml).join(', ')}</p>`).join('')

  const routes = [
    {
      path: '/',
      ...PAGE_SEO['/'],
      bodyHtml: `${navHtml}<main>
        <h1>Flo Studios — A Product Engineering &amp; Creative Studio</h1>
        <p>A product engineering &amp; creative studio in London, UK serving UK &amp; United States startups — building scalable software first, backed by creator systems.</p>
        <section>
          <h2>1. Development Division (Primary Flagship)</h2>
          <p>${escHtml(devDiv.whatWeDo.solution)}</p>
          <ul>
            <li><a href="/services?division=development">11-Stage Development Lifecycle</a></li>
            <li><a href="/digital-product-development">Digital Product &amp; Full-Stack Engineering (London &amp; USA)</a></li>
            <li><a href="/ai-development">AI Engineering, ML Systems &amp; Agentic Products</a></li>
            <li><a href="/mvp-development">MVP Development Agency for Startups (4–12 Weeks)</a></li>
            <li><a href="/london">London Software &amp; AI Product Engineering Studio</a></li>
            <li><a href="/usa">USA Product Engineering &amp; MVP Partner</a></li>
          </ul>
        </section>
        <section>
          <h2>2. Creator Division (Secondary Division)</h2>
          <p>${escHtml(creatorDiv.whatWeDo.solution)}</p>
          <p><a href="/services?division=creator">Explore the 8-Stage Creator Growth Pipeline</a> | <a href="/creator-systems">Creator Systems &amp; 3D Motion</a></p>
        </section>
        <section>
          <h2>Featured Work</h2>
          <ul>
            <li><a href="/work/c4future">C4Future — Carbon Intelligence (Climate AI)</a></li>
            <li><a href="/work/relay">Relay Collaboration Platform (AI Workspace)</a></li>
            <li><a href="/work/abstruct">ABSTRUCT (Brand &amp; Digital Craft)</a></li>
            <li><a href="/work/peak-club">Peak Club Snowboarding (Apparel &amp; Telemetry)</a></li>
          </ul>
        </section>
      </main>`,
    },
    {
      path: '/services',
      ...PAGE_SEO['/services'],
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Services', item: `${DOMAIN}/services` },
          ],
        },
        {
          '@type': 'Service',
          '@id': `${DOMAIN}/services#development`,
          name: '1. Development Division (Primary Flagship)',
          serviceType: 'Full-Lifecycle Software & Product Engineering',
          provider: { '@id': `${DOMAIN}/#organization` },
          areaServed: [
            { '@type': 'City', name: 'London' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' },
          ],
          description: devDiv.whatWeDo.solution,
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: devDiv.pipelineTitle,
            itemListElement: devDiv.stages.map((s, idx) => ({
              '@type': 'Offer',
              position: idx + 1,
              name: `${s.number} - ${s.title}`,
              description: s.description,
            })),
          },
        },
        {
          '@type': 'Service',
          '@id': `${DOMAIN}/services#creator`,
          name: '2. Creator Division (Secondary Division)',
          serviceType: 'Creator Growth Systems & 3D Motion Production',
          provider: { '@id': `${DOMAIN}/#organization` },
          description: creatorDiv.whatWeDo.solution,
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What does Flo Studios do?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Flo Studios is a full-lifecycle product engineering and creative studio serving London, UK and the United States. Our primary flagship is the Development Division (full-stack software, AI systems, UI/UX, and MVP builds across 11 lifecycle stages with zero broken handoffs), supported secondarily by our Creator Division.',
              },
            },
            {
              '@type': 'Question',
              name: 'What is the difference between Flo Studios Development Division and Creator Division?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Our #1 Development Division owns an 11-stage engineering lifecycle for SaaS platforms, AI systems, web/mobile apps, and startup MVPs. Our #2 Creator Division runs an 8-stage pipeline covering creator growth strategy, 3D CGI motion, and high-retention production.',
              },
            },
            {
              '@type': 'Question',
              name: 'How can UK and US startups work with Flo Studios?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Flo Studios operates out of London, UK (Sugar House Ln, London E15 2QS) and works directly across UK and US timezones. Book a discovery call or submit a brief at https://www.flostudio.co/contact or email theflostudios0@gmail.com.',
              },
            },
          ],
        },
      ],
      bodyHtml: `${navHtml}<main>
        <h1>Services &amp; Divisions — Flo Studios</h1>
        <section>
          <h2>1. ${escHtml(devDiv.name)} (${escHtml(devDiv.badge)})</h2>
          <p>${escHtml(devDiv.whatWeDo.solution)}</p>
          <ol>${devDiv.stages.map((s) => `<li><strong>${escHtml(s.title)}</strong>: ${escHtml(s.description)}</li>`).join('')}</ol>
        </section>
        <section>
          <h2>2. ${escHtml(creatorDiv.name)} (Secondary Division)</h2>
          <p>${escHtml(creatorDiv.whatWeDo.solution)}</p>
          <ol>${creatorDiv.stages.map((s) => `<li><strong>${escHtml(s.title)}</strong>: ${escHtml(s.description)}</li>`).join('')}</ol>
        </section>
        <section><h2>Engineering Stack</h2>${stackHtml}</section>
      </main>`,
    },
    {
      path: '/work',
      ...PAGE_SEO['/work'],
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Work', item: `${DOMAIN}/work` },
          ],
        },
        {
          '@type': 'CollectionPage',
          name: 'Flo Studios Client Portfolio & Case Studies',
          url: `${DOMAIN}/work`,
        },
      ],
      bodyHtml: `${navHtml}<main>
        <h1>Selected Work &amp; Case Studies — Flo Studios</h1>
        <ul>
          <li><a href="/work/c4future">C4Future — Carbon Intelligence</a>: Climate AI &amp; lifecycle emissions modeling.</li>
          <li><a href="/work/relay">Relay Collaboration Platform</a>: AI-assisted team messaging &amp; workflows.</li>
          <li><a href="/work/drone-sim">Multi-Drone 3D Path Optimizer</a>: Real-time 3D RRT* UAV simulation.</li>
          <li><a href="/work/abstruct">ABSTRUCT</a>: Construction architecture brand &amp; digital identity.</li>
          <li><a href="/work/peak-club">Peak Club Snowboarding</a>: Apparel identity &amp; telemetry app.</li>
          <li><a href="/work/ember-salt">Ember &amp; Salt</a>: Hospitality digital &amp; brand experience.</li>
          <li><a href="/work/blitzit-motion">Blitzit 2.0 Interface</a>: Precision UI micro-interactions.</li>
          <li><a href="/work/sv-showreel">SV Studio Showreel</a>: Brand direction &amp; 3D animation.</li>
          <li><a href="/work/apple-motion">Apple Product Motion</a>: Photorealistic CGI &amp; kinetic motion.</li>
        </ul>
      </main>`,
    },
    {
      path: '/about',
      ...PAGE_SEO['/about'],
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'About', item: `${DOMAIN}/about` },
          ],
        },
        {
          '@type': 'AboutPage',
          name: 'About Flo Studios',
          url: `${DOMAIN}/about`,
        },
      ],
      bodyHtml: `${navHtml}<main>
        <h1>About Flo Studios</h1>
        <p>Co-founded by Aman Pal and Mohit Ninama, Flo Studios operates out of London, UK and partners with venture-backed founders across the United Kingdom and the United States through our primary Development Division and secondary Creator Division.</p>
      </main>`,
    },
    {
      path: '/latest',
      ...PAGE_SEO['/latest'],
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Latest', item: `${DOMAIN}/latest` },
          ],
        },
      ],
      bodyHtml: `${navHtml}<main>
        <h1>Latest Essays &amp; Insights — Flo Studios</h1>
        <ul>${BLOG_POSTS.map((b) => `<li><a href="/latest/${escAttr(b.slug)}">${escHtml(b.title)}</a> — ${escHtml(b.cardExcerpt || b.excerpt)}</li>`).join('')}</ul>
      </main>`,
    },
    {
      path: '/careers',
      ...PAGE_SEO['/careers'],
      bodyHtml: `${navHtml}<main><h1>Careers at Flo Studios</h1><p>Explore engineering, product design, and creative roles at Flo Studios.</p></main>`,
    },
    {
      path: '/contact',
      ...PAGE_SEO['/contact'],
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Contact', item: `${DOMAIN}/contact` },
          ],
        },
        {
          '@type': 'ContactPage',
          name: 'Contact Flo Studios',
          url: `${DOMAIN}/contact`,
        },
      ],
      bodyHtml: `${navHtml}<main><h1>Contact Flo Studios</h1><p>Serving London, UK &amp; United States startups. Book a discovery call or email theflostudios0@gmail.com to start your project.</p></main>`,
    },
    {
      path: '/privacy',
      ...PAGE_SEO['/privacy'],
      bodyHtml: `${navHtml}<main><h1>Privacy Policy — Flo Studios</h1></main>`,
    },
    {
      path: '/terms',
      ...PAGE_SEO['/terms'],
      bodyHtml: `${navHtml}<main><h1>Terms of Use — Flo Studios</h1></main>`,
    },
    {
      path: '/work/abstruct',
      ...PAGE_SEO['/work/abstruct'],
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Work', item: `${DOMAIN}/work` },
            { '@type': 'ListItem', position: 3, name: 'ABSTRUCT', item: `${DOMAIN}/work/abstruct` },
          ],
        },
        {
          '@type': 'CreativeWork',
          name: 'ABSTRUCT Construction Brand Identity',
          creator: { '@id': `${DOMAIN}/#organization` },
          url: `${DOMAIN}/work/abstruct`,
        },
      ],
      bodyHtml: `${navHtml}<main><h1>ABSTRUCT — Brand &amp; Digital Case Study</h1><p>Monogram-led identity, visual system, and digital craft for a modern construction architecture firm.</p></main>`,
    },
  ]

  for (const sol of SOLUTION_LIST) {
    routes.push({
      path: sol.path,
      ...solutionSeo(sol),
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Services', item: `${DOMAIN}/services` },
            { '@type': 'ListItem', position: 3, name: sol.h1, item: `${DOMAIN}${sol.path}` },
          ],
        },
        {
          '@type': 'Service',
          '@id': `${DOMAIN}${sol.path}#service`,
          name: sol.h1,
          serviceType: sol.division,
          provider: { '@id': `${DOMAIN}/#organization` },
          areaServed: [
            { '@type': 'City', name: 'London' },
            { '@type': 'Country', name: 'United Kingdom' },
            { '@type': 'Country', name: 'United States' },
          ],
          description: sol.description,
        },
        ...(sol.faqs && sol.faqs.length > 0
          ? [
              {
                '@type': 'FAQPage',
                mainEntity: sol.faqs.map((item) => ({
                  '@type': 'Question',
                  name: item.q,
                  acceptedAnswer: { '@type': 'Answer', text: item.a },
                })),
              },
            ]
          : []),
      ],
      bodyHtml: `${navHtml}<main>
        <p>${escHtml(sol.division)}</p>
        <h1>${escHtml(sol.h1)}</h1>
        <p>${escHtml(sol.lead)}</p>
        <section>
          <h2>What Flo Studios Delivers</h2>
          <ul>${sol.capabilities.map((c) => `<li><strong>${escHtml(c.title)}</strong>: ${escHtml(c.desc)}</li>`).join('')}</ul>
        </section>
        <section><h2>Production Stack</h2>${stackHtml}</section>
        ${sol.faqs?.length ? `<section><h2>Frequently Asked Questions</h2>${sol.faqs.map((f) => `<h3>${escHtml(f.q)}</h3><p>${escHtml(f.a)}</p>`).join('')}</section>` : ''}
      </main>`,
    })
  }

  for (const [slug, cs] of Object.entries(CASE_STUDIES)) {
    routes.push({
      path: `/work/${slug}`,
      ...caseStudySeo(cs),
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Work', item: `${DOMAIN}/work` },
            { '@type': 'ListItem', position: 3, name: cs.title, item: `${DOMAIN}/work/${slug}` },
          ],
        },
        {
          '@type': 'CreativeWork',
          name: cs.title,
          description: cs.leadText || cs.leadQuote,
          creator: { '@id': `${DOMAIN}/#organization` },
          url: `${DOMAIN}/work/${slug}`,
        },
      ],
      bodyHtml: `${navHtml}<main>
        <h1>${escHtml(cs.title)}</h1>
        <p>${escHtml(cs.discipline)} (${escHtml(cs.year)})</p>
        <p>${escHtml(cs.leadText || cs.leadQuote)}</p>
        ${cs.challenge ? `<section><h2>The Challenge</h2><p>${escHtml(cs.challenge.body)}</p></section>` : ''}
        ${cs.system ? `<section><h2>System Architecture</h2><p>${escHtml(cs.system.description)}</p></section>` : ''}
      </main>`,
    })
  }

  for (const post of BLOG_POSTS) {
    const bodySections = (post.content || [])
      .map((block) => {
        const heading = block.heading ? `<h2>${escHtml(block.heading)}</h2>` : ''
        const paras = (block.paragraphs || []).map((p) => `<p>${escHtml(p)}</p>`).join('')
        return `<section>${heading}${paras}</section>`
      })
      .join('')

    routes.push({
      path: `/latest/${post.slug}`,
      ogType: 'article',
      ...articleSeo(post),
      schemaGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Latest', item: `${DOMAIN}/latest` },
            { '@type': 'ListItem', position: 3, name: post.displayTitle || post.title, item: `${DOMAIN}/latest/${post.slug}` },
          ],
        },
        {
          '@type': 'Article',
          headline: post.title,
          datePublished: post.published,
          description: post.excerpt || post.cardExcerpt,
          author: { '@type': 'Organization', name: post.author || 'Flo Studios' },
          publisher: { '@id': `${DOMAIN}/#organization` },
          mainEntityOfPage: `${DOMAIN}/latest/${post.slug}`,
        },
      ],
      bodyHtml: `${navHtml}<main><article><h1>${escHtml(post.title)}</h1><p>${escHtml(post.excerpt || '')}</p>${bodySections}</article></main>`,
    })
  }

  return routes
}

function main() {
  const templatePath = path.join(DIST_DIR, 'index.html')
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing build output at ${templatePath}. Run vite build first.`)
  }
  const template = fs.readFileSync(templatePath, 'utf8')
  const manifestDir = path.join(DIST_DIR, '.vite')
  const manifest = JSON.parse(fs.readFileSync(path.join(manifestDir, 'manifest.json'), 'utf8'))
  const routes = buildRoutes()

  for (const route of routes) {
    const html = renderRouteHtml(template, route, manifest)
    const outFile =
      route.path === '/'
        ? templatePath
        : path.join(DIST_DIR, route.path.replace(/^\/+/, ''), 'index.html')
    fs.mkdirSync(path.dirname(outFile), { recursive: true })
    fs.writeFileSync(outFile, html, 'utf8')
  }

  // Vercel serves 404.html with a real 404 status for unmatched URLs
  const notFound = {
    path: '/404',
    noindex: true,
    title: '404 | Page Not Found | Flo Studios',
    description: 'The page you requested could not be found. Return to the Flo Studios homepage or explore our work and open careers.',
    bodyHtml: '<main><h1>Page Not Found</h1><p><a href="/">Return to Home</a></p></main>',
  }
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), renderRouteHtml(template, notFound, manifest), 'utf8')
  fs.rmSync(manifestDir, { recursive: true })

  console.log(`Pre-rendered ${routes.length} static SEO/GEO routes into dist/`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
