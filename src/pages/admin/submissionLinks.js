export function getSafeExternalUrl(url) {
  if (!url || typeof url !== 'string') return null
  const clean = url.trim()
  if (/^(javascript|data|vbscript|file):/i.test(clean)) return null
  if (/^https?:\/\//i.test(clean)) return clean
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i.test(clean)) return `https://${clean}`
  return null
}

export function replyLink(item) {
  const subject = item.type === 'job' ? `Flo Studios Application - ${item.role}` : 'Flo Studios Inquiry - Project Scope'
  return `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(subject)}`
}
