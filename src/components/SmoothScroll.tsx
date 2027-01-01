import { useEffect } from 'react'
import { useRouter } from '@tanstack/react-router'
import Lenis from 'lenis'

/**
 * Smooth wheel scrolling (Lenis). It moves the real page scroll, so sticky
 * sections, Motion's useScroll and the router's scroll restoration keep working.
 * Touch keeps its native feel; people who ask for less motion get plain scrolling.
 */
export function SmoothScroll() {
  const router = useRouter()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // allowNestedScroll: the enquiry textarea scrolls itself when it overflows.
    const lenis = new Lenis({ autoRaf: true, allowNestedScroll: true })

    // Drop leftover momentum on a page change, or it would drag the new page
    // away from the top (or from the restored position).
    const settle = () => {
      lenis.stop()
      lenis.start()
    }
    const unsubscribe = [router.subscribe('onBeforeNavigate', settle), router.subscribe('onRendered', settle)]

    return () => {
      unsubscribe.forEach((off) => off())
      lenis.destroy()
    }
  }, [router])

  return null
}
