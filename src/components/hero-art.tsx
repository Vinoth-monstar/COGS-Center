import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { clinic } from '@/lib/business'

// Both illustrations follow native scrolling. CSS supplies their resting pose
// for servers, reduced-motion preferences and browsers without observers.
export function HeroArt({ kind }: { kind: 'book' | 'location' }) {
  const frame = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const art = frame.current
    const section = art?.closest('section')
    if (!art || !section || !('IntersectionObserver' in window)) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false, tick = 0
    function draw() {
      tick = 0
      if (!art || !section || preference.matches || !visible) return
      const rect = section.getBoundingClientRect()
      const offset = document.querySelector('header.site-header')?.getBoundingClientRect().height ?? 0
      const distance = kind === 'book' ? Math.max(95, rect.height * .30) : Math.max(140, rect.height * .58)
      const progress = Math.max(0, Math.min(1, (offset - rect.top) / distance))
      art.style.setProperty('--art-progress', progress.toFixed(4))
    }
    function schedule() { if (visible && !tick && !preference.matches) tick = requestAnimationFrame(draw) }
    function changePreference() { art?.style.removeProperty('--art-progress'); schedule() }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule() })
    observer.observe(section)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    preference.addEventListener('change', changePreference)
    return () => {
      cancelAnimationFrame(tick); observer.disconnect()
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule)
      preference.removeEventListener('change', changePreference)
    }
  }, [kind])

  if (kind === 'location') return <div className="location-art" ref={frame}>
    <img src="/editorial/visit-location.svg" alt="" width={1050} height={700} />
    {clinic.directions && <a className="location-directions" href={clinic.directions} target="_blank" rel="noreferrer">Open Google Maps <ArrowUpRight size={15} aria-hidden="true" /></a>}
  </div>

  return <div className="book-art" ref={frame}>
    <a className="book-stage" href="#video-catalogue" aria-label="Open the health video catalogue">
      <div className="book-pages"><img src="/anatomy/stomach.svg" alt="" width={590} height={887} /></div>
      <div className="book-cover">
        <div className="book-front">
          <img className="book-seal" src="/brand/cogs-seal.svg" alt="" width={34} height={34} />
          <span className="book-title">Health<br /><i>library.</i></span>
          <div className="book-inset"><img src="/anatomy/abdomen.svg" alt="" width={590} height={887} /></div>
        </div>
        <div className="book-inside"><img src="/anatomy/abdomen.svg" alt="" width={590} height={887} /></div>
      </div>
    </a>
  </div>
}
