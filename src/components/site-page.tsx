import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

/** Content starts visible, including on the server. Only its first entrance animates. */
export function SitePage({ children, className, sectionKey }: {
  children: ReactNode
  className: string
  sectionKey?: string
}) {
  const page = useRef<HTMLElement>(null)
  const seen = useRef(new WeakSet<Element>())
  useEffect(() => {
    const root = page.current
    if (!root || !('IntersectionObserver' in window)) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const running = new Set<Animation>()
    const observer = new IntersectionObserver(entries => {
      let order = 0
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        seen.current.add(entry.target)
        if (motion.matches) continue
        const delay = Math.min(order++, 3) * 38
        const animation = entry.target.animate(
          [{ opacity: .4, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 480, delay, easing: 'cubic-bezier(.18,.72,.22,1)', fill: 'backwards' }
        )
        running.add(animation)
        animation.onfinish = () => running.delete(animation)
      }
    }, { threshold: .07 })
    root.querySelectorAll('[data-reveal]').forEach(el => { if (!seen.current.has(el)) observer.observe(el) })
    const cancel = () => { running.forEach(anim => anim.cancel()); running.clear() }
    const preferenceChanged = () => { if (motion.matches) cancel() }
    motion.addEventListener('change', preferenceChanged)
    return () => { observer.disconnect(); motion.removeEventListener('change', preferenceChanged); cancel() }
  }, [sectionKey])
  return <main ref={page} id="main" className={className}>{children}</main>
}
