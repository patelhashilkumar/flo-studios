// Listed bottom to top. Development names use the technology groups shown on the services pages;
// Creator names follow the stages in divisionsData
export const STACK_LAYERS = {
  development: [
    { id: 'cloud', name: 'Data and cloud', detail: 'PostgreSQL, AWS, Vercel' },
    { id: 'ai', name: 'AI', detail: 'LLM agents, RAG, PyTorch' },
    { id: 'code', name: 'Backend and APIs', detail: 'Node.js, Python, GraphQL' },
    { id: 'interface', name: 'Interface', detail: 'React, Next.js, TypeScript' },
  ],
  creator: [
    { id: 'script', name: 'Script and storyboard', detail: 'Ideas, scripts, shot planning' },
    { id: 'edit', name: 'Editing', detail: 'Pacing, cuts, visual style' },
    { id: 'sound', name: 'Sound design', detail: 'Mixing, effects, music' },
    { id: 'publish', name: 'Packaging and release', detail: 'Thumbnails, titles, platforms' },
  ],
}
