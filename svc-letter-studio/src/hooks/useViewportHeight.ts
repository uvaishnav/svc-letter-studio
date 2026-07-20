import { useEffect } from 'react'

/**
 * Measures the actual iOS PWA viewport height using the visualViewport API
 * and sets CSS custom properties on :root.
 *
 * Why this exists:
 *   CSS `100dvh` / `100vh` / `-webkit-fill-available` all misreport on
 *   iOS Safari in standalone (Add to Home Screen) mode. The address bar
 *   hide/show animation causes the reported height to oscillate or
 *   overshoot by the home-indicator area (~34px). `window.visualViewport`
 *   always reflects the *true* visible area, so we read it on mount and
 *   on every resize, then push the values into CSS variables that the
 *   rest of the app consumes.
 *
 * Sets on :root:
 *   --app-height   – the visible viewport height in px
 *   --safe-top     – iOS safe-area-inset-top in px (0 on non-notched)
 *   --safe-bottom  – iOS safe-area-inset-bottom in px (0 on non-notched)
 */
export function useViewportHeight() {
  useEffect(() => {
    const root = document.documentElement

    function sync() {
      const vp = window.visualViewport
      if (!vp) return

      // visualViewport.height = visible height (excludes hidden chrome)
      root.style.setProperty('--app-height', `${vp.height}px`)

      // visualViewport.offsetTop = distance from top of layout viewport
      // to top of visible viewport. On notched iPhones in PWA mode this
      // accounts for the status bar / Dynamic Island area.
      // We approximate safe-top from offsetTop and safe-bottom from the
      // difference between the layout height and visible height minus offset.
      const safeTop = Math.round(vp.offsetTop)
      const safeBottom = Math.round(window.innerHeight - vp.height - vp.offsetTop)

      root.style.setProperty('--safe-top', `${Math.max(0, safeTop)}px`)
      root.style.setProperty('--safe-bottom', `${Math.max(0, safeBottom)}px`)
    }

    // Measure immediately and on every viewport change
    sync()
    window.visualViewport?.addEventListener('resize', sync)
    window.visualViewport?.addEventListener('scroll', sync)

    // Also listen for orientation changes which can cause a full layout shift
    window.addEventListener('orientationchange', () => {
      // Small delay — iOS needs a beat after orientationchange before
      // visualViewport reports the new dimensions
      setTimeout(sync, 150)
    })

    return () => {
      window.visualViewport?.removeEventListener('resize', sync)
      window.visualViewport?.removeEventListener('scroll', sync)
      window.removeEventListener('orientationchange', () => {})
    }
  }, [])
}
