import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUpRight, MapPin, Phone } from 'lucide-react'
import { clinic, doctorPortrait } from '@/lib/business'
import type { createAnatomyScene } from '@/lib/anatomy-scene'

const chapters = [
  { name: 'The body', first: 'Obesity &', last: 'gastro care.', description: 'Consultations on weight and digestive health in Velachery, with health guidance in Tamil.', image: '/anatomy/linen.svg', alt: 'A linen-clad figure viewed from the shoulders to the hips.', stop: 0 },
  { name: 'Inside the body', first: 'Inside the', last: 'abdomen.', description: 'Look beneath the surface. Follow the illustration to see where the stomach sits in the upper abdomen.', image: '/anatomy/abdomen.svg', alt: 'An illustrated abdomen with the stomach picked out in terracotta.', stop: .48 },
  { name: 'The stomach', first: 'Meet your', last: 'stomach.', description: `Explore digestive health in Tamil with ${clinic.doctor}, or bring your questions to the clinic.`, image: '/anatomy/stomach.svg', alt: 'An isolated three-dimensional stomach in warm terracotta.', stop: 1 },
] as const

function loadPlate(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Anatomy plate unavailable'))
    image.src = src
  })
}

export function AnatomyExperience() {
  const section = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const artwork = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const leader = useRef<SVGPathElement>(null)
  const marker = useRef<SVGCircleElement>(null)
  const select = useRef<(index: number) => void>(() => {})
  const [chapter, setChapter] = useState(0)
  const [interactive, setInteractive] = useState(false)
  const current = chapters[chapter]

  useEffect(() => {
    const root = section.current!, sticky = panel.current!, frame = artwork.current!, surface = canvas.current!
    const header = document.querySelector<HTMLElement>('.site-header')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let renderer: ReturnType<typeof createAnatomyScene> | undefined
    let disposed = false, pending = 0, generation = 0, index = 0
    let top = 0, length = 0, width = 0, height = 0, progress = 0
    let layers: Promise<HTMLImageElement[]> | undefined
    let lastDraw = -1

    function paint(value: number) {
      progress = Math.max(0, Math.min(1, value))
      const next = progress < .30 ? 0 : progress < .73 ? 1 : 2
      if (next !== index) { index = next; setChapter(next) }
      if (progress === lastDraw) return
      lastDraw = progress
      root.style.setProperty('--atlas-progress', String(progress))
      const point = renderer?.draw(progress, width, height)
      if (point) {
        const textX = width * .81, textY = height * .18
        leader.current?.setAttribute('d', `M ${point.x} ${point.y} L ${textX - 8} ${textY} H ${textX}`)
        marker.current?.setAttribute('cx', String(point.x))
        marker.current?.setAttribute('cy', String(point.y))
      }
    }
    function update() {
      pending = 0
      if (!reduced.matches && length > 0) paint((top - root.getBoundingClientRect().top) / length)
      else paint(progress)
    }
    function schedule() {
      if (!pending) pending = requestAnimationFrame(update)
    }
    function measure() {
      const headerHeight = header?.offsetHeight ?? 0
      root.style.setProperty('--atlas-header', headerHeight + 'px')
      // On short screens the copy scrolls normally until the illustration fits.
      top = Math.min(headerHeight, window.innerHeight - sticky.offsetHeight)
      root.style.setProperty('--atlas-top', top + 'px')
      length = Math.max(0, root.offsetHeight - sticky.offsetHeight)
      width = frame.clientWidth
      height = frame.clientHeight
      lastDraw = -1
      schedule()
    }
    async function configure() {
      const token = ++generation
      renderer?.dispose()
      renderer = undefined
      root.dataset.canvas = 'false'
      root.dataset.scroll = String(!reduced.matches)
      measure()
      if (reduced.matches) { paint(chapters[1].stop); return }
      try {
        layers ??= Promise.all(chapters.map(c => loadPlate(c.image)))
        const [{ createAnatomyScene }, images] = await Promise.all([import('@/lib/anatomy-scene'), layers])
        if (disposed || token !== generation) return
        renderer = createAnatomyScene(surface, images)
        lastDraw = -1
        update()
        root.dataset.canvas = 'true'
      } catch {
        // The same three plates remain available with native scrolling or chapter controls.
        layers = undefined
      }
    }
    function contextLost(event: Event) {
      event.preventDefault()
      generation++
      renderer?.dispose()
      renderer = undefined
      root.dataset.canvas = 'false'
    }
    select.current = next => {
      if (reduced.matches || length === 0) { paint(chapters[next].stop); return }
      const target = window.scrollY + root.getBoundingClientRect().top - top + length * chapters[next].stop
      window.scrollTo({ top: Math.round(target), behavior: 'smooth' })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(sticky)
    observer.observe(frame)
    observer.observe(root)
    if (header) observer.observe(header)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', schedule, { passive: true })
    reduced.addEventListener('change', configure)
    surface.addEventListener('webglcontextlost', contextLost)
    surface.addEventListener('webglcontextrestored', configure)
    setInteractive(true)
    void configure()
    return () => {
      disposed = true
      generation++
      cancelAnimationFrame(pending)
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', schedule)
      reduced.removeEventListener('change', configure)
      surface.removeEventListener('webglcontextlost', contextLost)
      surface.removeEventListener('webglcontextrestored', configure)
      renderer?.dispose()
    }
  }, [])

  return <section className="atlas" aria-label="From the whole body to the stomach" ref={section} data-chapter={chapter}>
    <div className="atlas-sticky" ref={panel}>
      <div className="atlas-layout site-width">
        <div className="atlas-copy">
          <p className="atlas-location"><MapPin aria-hidden="true" size={14} />{clinic.location || 'Chennai'}</p>
          <h1 className="atlas-title" aria-label="Obesity and gastro care in Chennai"><span key={chapter} aria-hidden="true">{current.first}<br /><em>{current.last}</em></span></h1>
          <p className="atlas-description" key={current.name}>{current.description}</p>
          <div className="atlas-actions">
            <a className="atlas-call" href={clinic.callHref}><Phone size={15} aria-hidden="true" />Call the clinic</a>
            <Link className="atlas-link" to="/health-library" search={{ topic: 'digestive' }}>Digestive health videos <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          {interactive && <button className="atlas-scroll" type="button" onClick={() => chapter < 2 ? select.current(chapter + 1) : document.getElementById('care-heading')?.scrollIntoView({ behavior: 'instant' })}>
            <span><ArrowDown size={15} aria-hidden="true" /></span>{chapter === 2 ? 'Explore care at COGS' : 'Scroll to look inside'}
          </button>}
        </div>
        {doctorPortrait && <figure className="atlas-portrait">
          <div className="portrait-window">
            <img src={doctorPortrait.src} width={doctorPortrait.width} height={doctorPortrait.height}
              alt={clinic.doctor} fetchPriority="high" />
          </div>
          <figcaption><strong>{clinic.doctor}</strong><span>{clinic.name}</span></figcaption>
        </figure>}
        <figure className="atlas-figure">
          <div className="atlas-art" ref={artwork} role="img" aria-label={current.alt}>
            <img className="atlas-poster" src={current.image} alt="" fetchPriority="high" />
            <div className="atlas-shadow" aria-hidden="true" />
            <canvas ref={canvas} aria-hidden="true" />
            <svg className="atlas-leader" aria-hidden="true"><path ref={leader} /><circle ref={marker} r="2.5" /></svg>
            <span className="atlas-pin" aria-hidden="true">Stomach</span>
          </div>
          <figcaption className="atlas-caption">
            <span className="atlas-plate-index" aria-hidden="true"><b>0{chapter + 1}</b> / 03</span>
            <span className="atlas-mobile-cue"><ArrowDown size={12} aria-hidden="true" />Scroll</span>
            <div className="atlas-chapters" role="group" aria-label="Illustration chapters">{chapters.map((item, i) =>
              <button key={item.image} type="button" disabled={!interactive} aria-pressed={chapter === i} onClick={() => select.current(i)}>{item.name}</button>
            )}</div>
          </figcaption>
        </figure>
      </div>
      <div className="atlas-track" aria-hidden="true"><i /></div>
    </div>
  </section>
}
