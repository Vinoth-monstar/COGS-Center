import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUpRight, MapPin, Phone, Play, X } from 'lucide-react'
import { clinic, doctorPortrait, videos } from '@/lib/business'
import type { createAnatomyScene } from '@/lib/anatomy-scene'

const plates = [
  { image: '/anatomy/linen.svg', alt: 'A linen-clad figure viewed from the shoulders to the hips.' },
  { image: '/anatomy/abdomen.svg', alt: 'An illustration of the upper abdomen with the stomach highlighted.' },
  { image: '/anatomy/stomach.svg', alt: 'A close-up of the three-dimensional stomach.' },
] as const

// Each reading pairs a plate with a related explanation from the clinic's library.
const readings = [
  { title: 'Beyond BMI', text: 'BMI uses weight and height. It can’t tell you how much of your body is fat or muscle.', video: videos.find(video => video.id === 'video1') },
  { title: 'Liver health', text: 'Liver changes can be hard to notice. Learn when to ask your doctor about liver tests.', video: videos.find(video => video.id === 'video3') },
  { title: 'After surgery', text: 'After gallbladder surgery, some people find fatty meals harder to digest.', video: videos.find(video => video.id === 'video6') },
] as const

const chapters = [
  { name: 'Cover', stop: 0 },
  { name: 'Body', stop: .34 },
  { name: 'Abdomen', stop: .66 },
  { name: 'Stomach', stop: 1 },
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
  const plateIndex = Math.max(0, chapter - 1)
  const plate = plates[plateIndex]
  const reading = readings[plateIndex]
  const dialog = useRef<HTMLDialogElement>(null)
  const [playing, setPlaying] = useState<(typeof videos)[number] | null>(null)

  useEffect(() => {
    if (playing && !dialog.current?.open) dialog.current?.showModal()
  }, [playing])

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
      const next = progress < .28 ? 0 : progress < .54 ? 1 : progress < .83 ? 2 : 3
      if (next !== index) { index = next; setChapter(next) }
      if (progress === lastDraw) return
      lastDraw = progress
      const turn = Math.min(1, progress / chapters[1].stop)
      const open = turn * turn * (3 - 2 * turn)
      const anatomy = Math.max(0, (progress - chapters[1].stop) / (1 - chapters[1].stop))
      root.style.setProperty('--book-open', String(open))
      root.style.setProperty('--journey-progress', String(progress))
      root.style.setProperty('--atlas-progress', String(anatomy))
      const point = renderer?.draw(anatomy, width, height)
      if (point) {
        const textX = width * .67, textY = height * .17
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
        layers ??= Promise.all(plates.map(plate => loadPlate(plate.image)))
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

  return <section id="illustrated-guide" className="atlas" aria-label={`${clinic.doctor}’s illustrated health guide`} ref={section} data-chapter={chapter}>
    <div className="atlas-sticky" ref={panel}>
      <div className="atlas-layout site-width">
        <div className="atlas-copy">
          <p className="atlas-location"><MapPin size={14} aria-hidden="true" />{clinic.location}</p>
          <h1 className="atlas-title">Obesity &amp;<br /><em>gastro care.</em></h1>
          <p className="atlas-description">Explore the body with {clinic.doctor}, and find care for weight and digestive health in Velachery.</p>
          <div className="atlas-actions">
            <a className="atlas-call" href={clinic.callHref}><Phone size={15} aria-hidden="true" />Call the clinic</a>
            <Link className="atlas-link" to="/health-library" search={{ topic: 'digestive' }}>Digestive health videos <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          {interactive && <button className="atlas-scroll" type="button" onClick={() => chapter < 3 ? select.current(chapter + 1) : document.getElementById('care-heading')?.scrollIntoView({ behavior: 'instant' })}>
            <span><ArrowDown size={15} aria-hidden="true" /></span>{['Scroll to open the book', 'Look inside the body', 'Explore the stomach', 'Explore care at COGS'][chapter]}
          </button>}
        </div>
        <figure className="atlas-figure">
          <div className="folio-stage">
            <div className="folio-volume">
              <div className="folio-page" aria-hidden={chapter === 0}>
                <div className="atlas-art" ref={artwork} role="img" aria-label={plate.alt}>
                  <img className="atlas-poster" src={plate.image} alt="" />
                  <div className="atlas-shadow" aria-hidden="true" />
                  <canvas ref={canvas} aria-hidden="true" />
                  <svg className="atlas-leader" aria-hidden="true"><path ref={leader} /><circle ref={marker} r="2.5" /></svg>
                  <span className="atlas-pin" aria-hidden="true">Stomach</span>
                </div>
                <span className="folio-legend">{['The whole body', 'The upper abdomen', 'The stomach'][plateIndex]}</span>
              </div>
              <div className="folio-hinge">
                <button type="button" className="folio-front" inert={chapter !== 0} disabled={!interactive}
                  aria-label={`Open ${clinic.doctor}’s illustrated health guide`} onClick={() => select.current(1)}>
                  <span className="folio-cover-line"><img src="/brand/cogs-seal.svg" alt="" />{clinic.name}</span>
                  <span className="folio-cover-title">Inside<br /><i>the body.</i></span>
                  {doctorPortrait && <span className="portrait-window"><img src={doctorPortrait.src} width={doctorPortrait.width} height={doctorPortrait.height} alt="" fetchPriority="high" /></span>}
                  <span className="folio-author">{clinic.doctor}</span>
                </button>
                <div className="folio-inside" inert={chapter === 0}>
                  <span className="folio-byline">{clinic.doctor} explains</span>
                  <div className="folio-reading">
                    <h2>{reading.title}</h2>
                    <p>{reading.text}</p>
                  </div>
                  {reading.video && <button type="button" className="folio-watch" onClick={() => setPlaying(reading.video ?? null)} aria-haspopup="dialog"
                    aria-label={`Watch ${reading.video.title} in Tamil`}><Play size={13} fill="currentColor" aria-hidden="true" />Watch in Tamil</button>}
                </div>
              </div>
            </div>
          </div>
          <figcaption className="atlas-caption">
            <span className="atlas-plate-index" aria-hidden="true"><b>0{chapter + 1}</b> / 04</span>
            <span className="atlas-mobile-cue"><ArrowDown size={13} aria-hidden="true" />{chapter === 0 ? 'Scroll to open' : 'Scroll'}</span>
            <div className="atlas-chapters" role="group" aria-label="Book chapters">{chapters.map((item, i) =>
              <button key={item.name} type="button" disabled={!interactive} aria-pressed={chapter === i} onClick={() => select.current(i)}>{item.name}</button>
            )}</div>
          </figcaption>
        </figure>
      </div>
      <div className="atlas-track" aria-hidden="true"><i /></div>
    </div>
    <dialog ref={dialog} className="folio-player" aria-labelledby="guide-video-title" onClose={() => setPlaying(null)}>
      {playing && <>
        <header><h2 id="guide-video-title">{playing.title}</h2><button type="button" aria-label="Close video" onClick={() => dialog.current?.close()}><X size={21} /></button></header>
        <iframe title={`${playing.title} — Tamil video by ${clinic.doctor}`}
          src={playing.embedUrl || `${playing.sourceUrl.replace(/\/$/, '')}/embed/`} allow="fullscreen; encrypted-media" allowFullScreen />
        <a href={playing.sourceUrl} target="_blank" rel="noreferrer">Watch on Instagram <ArrowUpRight size={14} aria-hidden="true" /></a>
      </>}
    </dialog>
  </section>
}
