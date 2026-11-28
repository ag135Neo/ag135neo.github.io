const canvas = document.querySelector<HTMLCanvasElement>('.lattice-visual canvas')
const motionAllowed = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')

if (canvas && 'IntersectionObserver' in window) {
  const preview = canvas
  let visible = false
  let loading = false

  const loadLattice = () => {
    if (loading || !visible || !motionAllowed.matches || document.hidden || document.readyState !== 'complete') return
    loading = true
    observer.disconnect()
    motionAllowed.removeEventListener('change', loadLattice)
    document.removeEventListener('visibilitychange', loadLattice)
    window.removeEventListener('load', loadLattice)
    // Give the document, fonts, and static illustration priority.
    window.setTimeout(() => {
      void import('./lattice').then(({ mountLattice }) => {
        if (preview.isConnected) mountLattice(preview)
      }).catch(() => {
        // The static illustration remains visible if the enhancement fails.
      })
    }, 350)
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    loadLattice()
  })
  observer.observe(preview.parentElement!)
  motionAllowed.addEventListener('change', loadLattice)
  document.addEventListener('visibilitychange', loadLattice)
  window.addEventListener('load', loadLattice)
}
