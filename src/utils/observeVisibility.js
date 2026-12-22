// Combine viewport and tab visibility so returning to a tab only restarts visible work.
export function observeVisibility(element, update, threshold = 0) {
  let intersects = typeof IntersectionObserver === 'undefined'
  const notify = () => update(intersects && !document.hidden)
  const observer = intersects ? null : new IntersectionObserver(([entry]) => {
    intersects = entry.isIntersecting && entry.intersectionRatio >= threshold
    notify()
  }, { threshold })
  observer?.observe(element)
  document.addEventListener('visibilitychange', notify)
  notify()
  return () => {
    observer?.disconnect()
    document.removeEventListener('visibilitychange', notify)
  }
}

export function observeVideoPlayback(video, threshold) {
  const disconnect = observeVisibility(video, visible => {
    if (visible) video.play().catch(() => {})
    else video.pause()
  }, threshold)
  return () => {
    disconnect()
    video.pause()
  }
}
