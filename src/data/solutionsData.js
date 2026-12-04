/**
 * High-intent service & geographic landing page definitions for Flo Studios.
 * URLs strictly reference https://www.flostudio.co; brand text strictly uses "Flo Studios".
 */

export const TECH_STACK = [
  { group: 'Frontend & Interactive', items: ['React 19', 'Next.js', 'TypeScript', 'Vite', 'Three.js / WebGL', 'GSAP'] },
  { group: 'Backend & APIs', items: ['Node.js', 'Python', 'FastAPI', 'PostgreSQL', 'Supabase', 'REST & GraphQL'] },
  { group: 'AI & Applied ML', items: ['LLM Agents & RAG', 'OpenAI / Anthropic / Gemini APIs', 'XGBoost', 'TreeSHAP', 'PyTorch', 'Vector Search'] },
  { group: 'Cloud & Reliability', items: ['Vercel Edge', 'AWS', 'Cloudflare Workers', 'Docker', 'CI/CD', 'Core Web Vitals'] },
]

export const SOLUTIONS = {
  'digital-product-development': {
    slug: 'digital-product-development',
    path: '/digital-product-development',
    division: '1. Development Division (Primary Flagship)',
    title: 'Digital Product & Full-Stack Engineering Studio | Flo Studios (London & USA)',
    description:
      'Flo Studios engineers full-stack SaaS platforms, web applications, mobile apps, and AI systems for venture-backed startups across London, UK and the United States with zero broken handoffs.',
    h1: 'Digital product engineering from architecture to scale.',
    lead: 'Flo Studios partners with founders and product leaders across London and the United States to take complex web apps, SaaS platforms, and digital products from whiteboard strategy through full-stack engineering and production launch.',
    highlights: [
      { value: '11 Stages', label: 'Unified Build Lifecycle' },
      { value: '0 Handoffs', label: 'Strategy to Launch' },
      { value: 'London & USA', label: 'Primary Markets' },
    ],
    capabilities: [
      { title: 'Product Strategy & PRDs', desc: 'Translating founder vision into clear requirements, system boundaries, and milestone roadmaps.' },
      { title: 'UI/UX & Design Systems', desc: 'Component libraries, user flows, and responsive interfaces engineered for clarity and speed.' },
      { title: 'Full-Stack Web & SaaS', desc: 'Production React, Next.js, TypeScript, Node.js, Python, and PostgreSQL architectures built to scale.' },
      { title: 'AI & Data Integration', desc: 'Native LLM workflows, predictive ML pipelines, and real-time analytics embedded into core workflows.' },
      { title: 'QA & Security Hardening', desc: 'Automated test suites, input validation, least-privilege auth, and edge performance profiling.' },
      { title: 'Cloud Launch & Iteration', desc: 'Zero-downtime deployment, monitoring telemetry, and post-launch optimization.' },
    ],
    caseStudySlugs: ['relay', 'c4future', 'abstruct'],
    faqs: [
      {
        q: 'What does Flo Studios build in the Development Division?',
        a: 'Flo Studios builds full-stack SaaS applications, AI-powered platforms, B2B web apps, internal operational tools, and startup MVPs across all 11 lifecycle stages with one unified team.',
      },
      {
        q: 'How is Flo Studios different from traditional dev shops?',
        a: 'Instead of handing briefs between separate strategy, design, frontend, and backend agencies, Flo Studios keeps one specialist team from planning and UI/UX through deployment and launch user acquisition.',
      },
      {
        q: 'Does Flo Studios work with clients in both London and the USA?',
        a: 'Yes. Flo Studios operates from London, UK (E15 2QS) and actively partners with startups and venture-backed companies across the United Kingdom and United States with overlapping UK/US engineering sprints.',
      },
    ],
  },
  'ai-development': {
    slug: 'ai-development',
    path: '/ai-development',
    division: '1. Development Division — AI Engineering',
    title: 'AI Engineering, ML Systems & Agentic Products | Flo Studios (London & USA)',
    description:
      'Flo Studios designs and ships production AI applications, RAG pipelines, XGBoost predictive models, and autonomous workflows for startups in London and the USA.',
    h1: 'Production AI systems engineered beyond thin wrappers.',
    lead: 'From explainable machine learning engines (XGBoost & TreeSHAP) to multi-step LLM agents and semantic search, Flo Studios builds reliable, observable AI products for UK and US companies.',
    highlights: [
      { value: 'ML & LLMs', label: 'Hybrid AI Stack' },
      { value: 'Python / FastAPI', label: 'Inference Core' },
      { value: 'London & USA', label: 'Venture Focus' },
    ],
    capabilities: [
      { title: 'LLM Agents & Orchestration', desc: 'Deterministic tool-calling workflows, structured outputs, evaluation harnesses, and fallback routing.' },
      { title: 'RAG & Knowledge Search', desc: 'Hybrid semantic and lexical retrieval over company docs, databases, and live APIs with citation grounding.' },
      { title: 'Applied ML & Explainability', desc: 'Tabular forecasting, carbon intelligence, and TreeSHAP feature attribution built in Python.' },
      { title: 'AI-Native Product UI/UX', desc: 'Streaming interfaces, human-in-the-loop review controls, and latency-masked interactions.' },
      { title: 'Evaluation & Guardrails', desc: 'Automated accuracy regression suites, cost budgets, and prompt/PII safety checks.' },
      { title: 'High-Throughput Serving', desc: 'Low-latency FastAPI, Edge Workers, and async queue architectures ready for real customer traffic.' },
    ],
    caseStudySlugs: ['c4future', 'relay', 'drone-sim'],
    faqs: [
      {
        q: 'What proven AI systems has Flo Studios delivered?',
        a: 'Flo Studios engineered C4Future (XGBoost + TreeSHAP climate lifecycle emissions intelligence) and Relay (AI-assisted team collaboration and autonomous workflow orchestration), as well as real-time 3D RRT* path optimization.',
      },
      {
        q: 'Do you build custom ML models as well as LLM integrations?',
        a: 'Yes. Depending on the problem, Flo Studios builds classical/gradient-boosted ML pipelines in Python alongside LLM agent architectures and hybrid retrieval systems.',
      },
      {
        q: 'How do London and US startups engage Flo Studios for AI builds?',
        a: 'Most engagements start with a 1-week technical feasibility and architecture scoping sprint before shipping an investor-ready AI MVP in 4 to 10 weeks.',
      },
    ],
  },
  'mvp-development': {
    slug: 'mvp-development',
    path: '/mvp-development',
    division: '1. Development Division — Startup MVP Studio',
    title: 'MVP Development Agency for Startups (London & USA) | Flo Studios',
    description:
      'Launch investor-ready software MVPs in 4–12 weeks. Flo Studios handles product strategy, UI/UX, full-stack engineering, QA, and launch for UK and US founders.',
    h1: 'Zero-to-one MVP engineering built to survive scale.',
    lead: 'Flo Studios helps pre-seed, seed, and Series A founders in London and the United States go from raw thesis to a tested, high-craft production MVP without throwaway prototypes.',
    highlights: [
      { value: '4–12 Weeks', label: 'Typical MVP Window' },
      { value: '11 Stages', label: 'Full Build Ownership' },
      { value: 'Production', label: 'Clean Scalable Code' },
    ],
    capabilities: [
      { title: 'Tight Scope Calibration', desc: 'Cutting bloat before writing a line of code so your first release proves the core value proposition.' },
      { title: 'Investor-Grade Product Design', desc: 'Sharp typography, custom interactions, and intuitive onboarding that builds immediate user trust.' },
      { title: 'Clean Full-Stack Codebase', desc: 'Tested React/Next.js + Node/Python backends your future in-house engineers can inherit cleanly.' },
      { title: 'Payments, Auth & Telemetry', desc: 'Stripe billing, role-based auth, event analytics, and error tracking wired from week one.' },
      { title: 'Launch Assets & SEO/GEO Setup', desc: 'Pre-rendered marketing pages, Core Web Vitals optimization, and motion teasers under one roof.' },
      { title: 'Post-Launch Iteration', desc: 'We stay past launch day to ship customer feedback and prepare technical due diligence materials.' },
    ],
    caseStudySlugs: ['relay', 'c4future', 'peak-club'],
    faqs: [
      {
        q: 'How long does MVP development take at Flo Studios?',
        a: 'A focused startup MVP typically ships in 4 to 12 weeks depending on integrations, custom AI pipelines, and multi-platform scope.',
      },
      {
        q: 'Can Flo Studios audit or rebuild a vibe-coded prototype for production?',
        a: 'Yes. Flo Studios regularly takes early Cursor, Lovable, or Bolt prototypes and hardens architecture, security, database design, and UI/UX into production software.',
      },
      {
        q: 'Does Flo Studios also produce launch motion and brand assets for the MVP?',
        a: 'Yes. Through our secondary Creator Division, startups can pair their software launch with 3D product reels, launch films, and brand systems with zero extra vendors.',
      },
    ],
  },
  london: {
    slug: 'london',
    path: '/london',
    division: 'London, United Kingdom Studio',
    title: 'London Software, AI & Product Engineering Studio | Flo Studios',
    description:
      'Based at Sugar House Ln, London E15 2QS — Flo Studios partners with UK startups and enterprises on full-stack web apps, AI systems, MVP builds, and brand motion.',
    h1: 'Product engineering and AI built in London.',
    lead: 'From our studio at Sugar House Ln, London E15 2QS, Flo Studios partners with venture-backed British founders and scale-ups across fintech, climate AI, SaaS, and digital commerce.',
    highlights: [
      { value: 'E15 2QS', label: 'London Studio' },
      { value: 'UK / GMT', label: 'Direct Sprint Sync' },
      { value: '1. Dev / 2. Creator', label: 'Dual-Division' },
    ],
    capabilities: [
      { title: 'London Startup MVPs', desc: 'Rapid product discovery, prototyping, and full-stack shipping aligned with UK seed & Series A milestones.' },
      { title: 'Enterprise & SaaS Engineering', desc: 'Modernizing core web platforms with strict UK GDPR data handling, testing, and auditability.' },
      { title: 'Applied AI & Data Systems', desc: 'Explainable ML models, RAG knowledge assistants, and workflow automation built for regulated industries.' },
      { title: 'Design Systems & WebGL Craft', desc: 'Distinctive interfaces, interactive 3D product showcases, and sub-second Core Web Vitals.' },
      { title: 'Dedicated Launch & GTM Support', desc: 'Technical SEO, AI search optimization, and launch motion assets coordinated seamlessly.' },
      { title: 'Transparent Milestone Cadence', desc: 'Weekly shipped demos, direct Slack/Linear access, and zero opaque agency layers.' },
    ],
    caseStudySlugs: ['c4future', 'abstruct', 'relay'],
    faqs: [
      {
        q: 'Where is Flo Studios located in London?',
        a: 'Flo Studios is located at Sugar House Ln, London E15 2QS, United Kingdom, collaborating in-person across London and remotely across the UK and USA.',
      },
      {
        q: 'What industries does Flo Studios serve in the UK?',
        a: 'We partner with London and UK startups across Climate Tech, B2B SaaS, AI tooling, spatial simulation, and modern consumer brands.',
      },
    ],
  },
  usa: {
    slug: 'usa',
    path: '/usa',
    division: 'United States Product Engineering Partner',
    title: 'USA Product Engineering, AI & MVP Studio | Flo Studios',
    description:
      'Flo Studios partners with venture-backed US startups across New York, San Francisco, Austin, and nationwide to architect and ship full-stack software, AI products, and MVPs.',
    h1: 'Senior product engineering for US startups.',
    lead: 'Flo Studios embeds directly with US founders across EST, CST, and PST timezones—delivering senior strategy, UI/UX, full-stack software, and AI engineering without fragmented contractors.',
    highlights: [
      { value: 'EST / PST', label: 'US Timezone Overlap' },
      { value: '11 Stages', label: 'End-to-End Build' },
      { value: 'Zero Silos', label: 'Design + Engineering' },
    ],
    capabilities: [
      { title: 'YC & Seed-Stage MVP Builds', desc: 'Helping US founders move from deck to live paying customers in 4 to 10 weeks.' },
      { title: 'AI Product Architecture', desc: 'Production LLM agents, semantic pipelines, and Python/Node backends engineered for reliability.' },
      { title: 'High-Craft Frontend Systems', desc: 'US-grade typography, interactive data visualization, and responsive web applications in React/Next.js.' },
      { title: 'Product-Led Growth Foundations', desc: 'SSR/pre-rendering, technical SEO, AI discoverability, and fast checkout/onboarding flows.' },
      { title: 'Coordinated Product Launches', desc: 'Launch videos and 3D product motion produced in sync with engineering release dates.' },
      { title: 'Full IP & Repo Ownership', desc: '100% clean Git history, automated tests, documentation, and smooth handoff whenever you hire internally.' },
    ],
    caseStudySlugs: ['relay', 'c4future', 'blitzit-motion'],
    faqs: [
      {
        q: 'How does Flo Studios collaborate with companies in the United States?',
        a: 'Flo Studios maintains dedicated overlap hours with New York (EST) and San Francisco (PST) teams, shipping weekly builds directly into your Git repositories, Linear/Jira boards, and Slack channels.',
      },
      {
        q: 'Who retains intellectual property for software built by Flo Studios?',
        a: 'Clients retain 100% ownership of all source code, designs, models, and deployment infrastructure from day one.',
      },
    ],
  },
  'creator-systems': {
    slug: 'creator-systems',
    path: '/creator-systems',
    division: '2. Creator Division (Secondary Division)',
    title: 'Creator Division — Content Growth, 3D Motion & Studio Production | Flo Studios',
    description:
      'Flo Studios secondary Creator Division builds 8-stage content growth systems, 3D CGI motion, and high-retention video production for creators and technology brands.',
    h1: 'High-retention creator systems and 3D motion craft.',
    lead: 'As our secondary flagship alongside our primary Development Division, the Flo Studios Creator Division turns attention into durable brand assets across ideation, scripting, 3D CGI, post-production, and distribution.',
    highlights: [
      { value: '8 Stages', label: 'Creator Pipeline' },
      { value: '3D & CGI', label: 'Kinetic Motion' },
      { value: 'UK & USA', label: 'Global Reach' },
    ],
    capabilities: [
      { title: 'Ideation & Narrative Positioning', desc: 'Topic selection and hook architecture engineered around high-intent audience retention.' },
      { title: '3D CGI & Product Motion', desc: 'Photorealistic renders, fluid dynamics, and software launch films built in Cinema 4D, Blender, and WebGL.' },
      { title: 'High-Retention Post-Production', desc: 'Precision pacing, kinetic typography, and spatial sound design crafted frame by frame.' },
      { title: 'Packaging & Visual Systems', desc: 'Thumbnails, visual identities, and modular campaign kits built for multi-platform consistency.' },
      { title: 'Distribution & Analytics', desc: 'Cross-channel publishing cadence backed by retention curves and iterative feedback loops.' },
      { title: 'Integrated Launch Synergy', desc: 'Seamless pairing with our Development Division when launching software products or rebrands.' },
    ],
    caseStudySlugs: ['sv-showreel', 'blitzit-motion', 'apple-motion'],
    faqs: [
      {
        q: 'How does the Creator Division connect with Flo Studios Development Division?',
        a: 'Our Development Division is our #1 primary flagship building software products, while our #2 Creator Division produces the 3D motion, launch films, and audience growth systems that help products and creators stand out.',
      },
    ],
  },
}

export const SOLUTION_LIST = Object.values(SOLUTIONS)
