import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const jumpTo = (target, offset = 0) => {
  if (window.__lenis) window.__lenis.scrollTo(target, { immediate: true, offset })
  else window.scrollTo({ top: target ? window.scrollY + target.getBoundingClientRect().top + offset : 0, behavior: 'instant' })
}

export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      jumpTo(0)
      return
    }
    // The linked section may belong to a page that is still downloading, so look for it for up to 3 seconds
    let tries = 60
    let timer
    const find = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) jumpTo(target, -60)
      else if (tries-- > 0) timer = setTimeout(find, 50)
    }
    find()
    return () => clearTimeout(timer)
  }, [pathname, search, hash])

  return null
}
