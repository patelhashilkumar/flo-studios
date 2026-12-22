import { lazy } from 'react'

// Resilient lazy-loaded secondary routes: auto-reloads if browser attempts to load stale deployment chunk
export function lazyWithRetry(componentImport) {
  return lazy(async () => {
    try {
      return await componentImport()
    } catch (error) {
      try {
        const canUseStorage = typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined'
        const alreadyRefreshed = canUseStorage ? window.sessionStorage.getItem('flo_chunk_retry') : null
        if (!alreadyRefreshed) {
          if (canUseStorage) window.sessionStorage.setItem('flo_chunk_retry', 'true')
          if (typeof window !== 'undefined') {
            window.location.reload()
            return { default: () => null }
          }
        }
        if (canUseStorage) window.sessionStorage.removeItem('flo_chunk_retry')
      } catch {
        // Fallback gracefully if storage access is denied
      }
      throw error
    }
  })
}
