import { useEffect } from 'react'

/**
 * Measures the actual iOS PWA viewport height using the visualViewport API
 * and applies it as an inline style on #root.
 *
 * Why this exists:
 *   CSS `100dvh` / `100vh` / `-webkit-fill-available` all misreport on
 *   iOS Safari in standalone (Add to Home Screen) mode. The address bar
 *   hide/show animation causes the reported height to oscillate or
 *   overshoot by the home-indicator area (~34px). `window.visualViewport`
 *   always reflects the *true* visible area.
 *
 * Strategy (two-phase):
 *   1. CSS handles FIRST PAINT via the cascade in index.css:
 *        #root { height: 100%; height: 100dvh; height: -webkit-fill-available; }
 *      On Safari PWA, -webkit-fill-available wins and gives the correct
 *      viewport height from frame 1.
 *   2. AFTER mount, this hook sets #root.style.height to the exact pixel
 *      value from visualViewport. This takes precedence over CSS (inline
 *      style > stylesheet) and stays in sync on resize/orientation change.
 */
export function useViewportHeight() {
  useEffect(() => {
    const root = document.getElementById('root')!

    function sync() {
      const vp = window.visualViewport
      if (!vp) return

      // Set exact pixel height on #root inline style — beats CSS cascade.
      // This only runs after mount, so first paint is handled by CSS.
      root.style.height = `${vp.height}px`

      // Safe-area approximations from visualViewport offsets
      const safeTop = Math.round(vp.offsetTop)
      const safeBottom = Math.round(window.innerHeight - vp.height - vp.offsetTop)

      root.style.setProperty('--safe-top', `${Math.max(0, safeTop)}px`)
      root.style.setProperty('--safe-bottom', `${Math.max(0, safeBottom)}px`)
    }

    // Named reference for proper cleanup
    function onOrientationChange() {
      setTimeout(sync, 150)
    }

    // Measure immediately
    sync()

    // Listen for viewport changes (keyboard, scroll, dynamic toolbar)
    window.visualViewport?.addEventListener('resize', sync)
    window.visualViewport?.addEventListener('scroll', sync)

    // Orientation change needs a small delay for iOS to settle
    window.addEventListener('orientationchange', onOrientationChange)

    return () => {
      window.visualViewport?.removeEventListener('resize', sync)
      window.visualViewport?.removeEventListener('scroll', sync)
      window.removeEventListener('orientationchange', onOrientationChange)
      // Restore CSS cascade so a remount starts fresh
      root.style.height = ''
    }
  }, [])
}
