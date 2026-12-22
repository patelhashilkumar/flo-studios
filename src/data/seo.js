/**
 * Search titles and descriptions, shared by the live pages and the pre-rendered HTML so the two never
 * disagree. Google shows roughly 60 characters of a title and 155 of a description.
 */
const BRAND = 'Flo Studios'
export const TITLE_LIMIT = 62
export const DESCRIPTION_LIMIT = 158

export function clip(text = '', limit = DESCRIPTION_LIMIT) {
  const clean = String(text).replace(/\s+/g, ' ').trim()
  if (clean.length <= limit) return clean
  const sentence = clean.slice(0, limit).match(/^.*[.!?](?=\s|$)/)?.[0]
  if (sentence && sentence.length > limit * 0.55) return sentence
  return `${clean.slice(0, limit).replace(/[\s,;:–—-]+\S*$/, '')}…`
}

const withBrand = (title) => {
  const full = `${title} | ${BRAND}`
  return full.length <= TITLE_LIMIT ? full : clip(title, TITLE_LIMIT)
}

export const PAGE_SEO = {
  '/': {
    title: 'Flo Studios | Product Engineering, AI & MVP Studio',
    description: 'Flo Studios takes digital products from idea to launch with one team: strategy, UI/UX, full-stack and AI engineering, and creator growth. London and USA.',
  },
  '/services': {
    title: 'Services: Product Development & Creator Growth | Flo Studios',
    description: 'Two divisions, one team. Our Development Division covers all 11 stages from planning to launch. Our Creator Division covers scripting to distribution.',
  },
  '/work': {
    title: 'Work & Case Studies | Flo Studios',
    description: 'Case studies from Flo Studios: AI and full-stack products, 3D and motion design, and brand systems, with how each one was designed and built.',
  },
  '/work/abstruct': {
    title: 'ABSTRUCT Brand Identity Case Study | Flo Studios',
    description: 'A monogram-led identity for ABSTRUCT Construction in ivory, charcoal and signal red, applied from site hoardings to hard hats and digital.',
  },
  '/about': {
    title: 'About Us | Flo Studios',
    description: 'Meet Flo Studios, a studio led by co-founders Aman Pal and Mohit Ninama that carries products from first idea to launch as one accountable partner.',
  },
  '/latest': {
    title: 'Latest Articles | Flo Studios',
    description: 'Essays from Flo Studios on product strategy, design, AI and building for creators: what makes products last after launch, and what quietly kills them.',
  },
  '/careers': {
    title: 'Careers | Flo Studios',
    description: 'Open roles at Flo Studios. Join a studio that pairs taste with engineering across product, design, AI and motion, and apply directly online.',
  },
  '/contact': {
    title: 'Contact Us & Book a Call | Flo Studios',
    description: 'Book a 15-minute call with the founders of Flo Studios or send a written brief. We work with startups and creators in London, the UK and the USA.',
  },
  '/privacy': {
    title: 'Privacy Policy | Flo Studios',
    description: 'What personal data Flo Studios collects through this website, why we collect it, how long we keep it, and the rights you have over it.',
  },
  '/terms': {
    title: 'Terms of Use | Flo Studios',
    description: 'The terms that govern your use of flostudio.co, including intellectual property, acceptable use and how our service engagements work.',
  },
}

export const caseStudySeo = (study) => ({
  title: withBrand(`${study.title.split(' — ')[0]} Case Study`),
  description: clip(study.leadText || study.leadQuote),
})

export const articleSeo = (post) => ({
  title: withBrand(post.displayTitle || post.title),
  description: clip(post.excerpt || post.cardExcerpt),
})

export const solutionSeo = (solution) => ({
  title: solution.title,
  description: clip(solution.description),
})
