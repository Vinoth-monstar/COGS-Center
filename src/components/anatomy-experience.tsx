import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, MoveHorizontal, Pause, Play, RotateCcw, RotateCw } from 'lucide-react'
import type { AnatomyControls, AnatomyFocus } from '@/lib/anatomy-scene'

const focuses: { id: AnatomyFocus; label: string; title: string; description: string }[] = [
  { id: 'body', label: 'Whole body', title: 'A little understanding goes a long way.', description: 'Explore the connections within. Clear health guidance starts with a clearer picture.' },
  { id: 'digestive', label: 'Stomach & gut', title: 'Get to know your digestive health.', description: 'Discover the doctor’s Tamil explanations on digestive health and life after surgery.' },
  { id: 'liver', label: 'Liver health', title: 'Your liver health, better understood.', description: 'Explore the doctor’s explanation of liver health and questions to bring to your consultation.' },
]

function AnatomyFallback() {
  return <svg viewBox="0 0 400 570" className="anatomy-fallback" role="img" aria-label="Stylised illustration of the body and digestive organs">
    <defs><linearGradient id="anatomy-fallback-skin" x2="1" y2=".6"><stop stopColor="#9ed5c8" stopOpacity=".08" /><stop offset=".55" stopColor="#c5eee0" stopOpacity=".25" /><stop offset="1" stopColor="#a0d0c7" stopOpacity=".08" /></linearGradient></defs>
    <ellipse cx="200" cy="80" rx="30" ry="43" fill="url(#anatomy-fallback-skin)" stroke="#98d7ca" strokeOpacity=".4" />
    <path d="M179 119 L177 143 L139 159 Q125 164 116 195 L84 350 Q84 370 99 362 L139 235 L145 297 Q131 349 148 398 L164 476 L188 476 L200 411 L212 476 L236 476 L252 398 Q269 349 255 297 L261 235 L301 362 Q316 370 316 350 L284 195 Q275 164 261 159 L223 143 L221 119" fill="url(#anatomy-fallback-skin)" stroke="#9dd6cb" strokeOpacity=".4" />
    <path d="M201 159 L201 238 Q201 252 217 260" fill="none" stroke="#f0b6a2" strokeWidth="9" strokeLinecap="round" />
    <path d="M218 247 Q240 235 250 261 Q261 297 228 309 Q211 316 196 297 Q186 283 177 294" fill="#d9957e" stroke="#f0b6a2" strokeWidth="3" />
    <path d="M153 258 Q179 239 205 251 L208 270 Q186 291 158 280Z" fill="#ad7769" />
    <path d="M162 383 L150 370 L150 329 Q150 318 165 318 L239 318 Q250 318 250 332 L250 377 L218 400 L218 419" fill="none" stroke="#b5867c" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M171 334 L230 334 Q240 334 237 346 L173 350 Q160 350 168 363 L230 367 Q242 367 230 381 L174 381" fill="none" stroke="#e5b49d" strokeWidth="9" strokeLinecap="round" />
    <ellipse cx="200" cy="495" rx="110" ry="15" fill="none" stroke="#8bdac7" strokeOpacity=".3" />
  </svg>
}

export function AnatomyExperience() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stomachLabel = useRef<HTMLDivElement>(null)
  const liverLabel = useRef<HTMLDivElement>(null)
  const controls = useRef<AnatomyControls>({ focus: 'body', paused: false, turn: 0 })
  const [focus, setFocus] = useState<AnatomyFocus>('body')
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [ready, setReady] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const selected = focuses.find(option => option.id === focus)!

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    update(); preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    let cancelled = false
    let dispose: (() => void) | undefined
    const target = canvas.current
    if (!target) return
    import('@/lib/anatomy-scene').then(({ createAnatomyScene }) => {
      if (cancelled) return
      try {
        dispose = createAnatomyScene(target, {
          controls: controls.current,
          onProject(stomach, liver) {
            if (stomachLabel.current) stomachLabel.current.style.transform = `translate(${stomach[0]}px, ${stomach[1]}px)`
            if (liverLabel.current) liverLabel.current.style.transform = `translate(${liver[0]}px, ${liver[1]}px)`
          },
          onUnavailable: () => { if (!cancelled) { setReady(false); setUnavailable(true) } },
        })
        setReady(true)
      } catch { setUnavailable(true) }
    }).catch(() => { if (!cancelled) setUnavailable(true) })
    return () => { cancelled = true; dispose?.() }
  }, [])

  useEffect(() => {
    controls.current.focus = focus
    controls.current.paused = paused || reducedMotion
    canvas.current?.dispatchEvent(new Event('anatomy-update'))
  }, [focus, paused, reducedMotion])

  function rotate(direction: number) {
    controls.current.turn += direction * .30
    canvas.current?.dispatchEvent(new Event('anatomy-update'))
  }

  return <div className={`anatomy-experience ${ready ? 'anatomy-ready' : ''}`} data-focus={focus}>
    <div className="anatomy-figure">
      <div className="anatomy-ambient" aria-hidden="true" />
      <div className="anatomy-topline"><span><i aria-hidden="true" />A CLOSER LOOK WITHIN</span><span className="anatomy-sidenote">COGS / HEALTH EXPLAINED</span></div>
      <div className="anatomy-fallback-wrap" aria-hidden={ready}><AnatomyFallback /></div>
      <canvas ref={canvas} className="anatomy-canvas" role="img" aria-label="Interactive 3D illustration of a translucent body, stomach, liver and intestines. Drag horizontally or use the rotate buttons to explore." aria-hidden={!ready} />
      <div className="anatomy-label-anchor anatomy-stomach-anchor" ref={stomachLabel} aria-hidden="true"><span className="anatomy-label anatomy-label-stomach"><i />Stomach</span></div>
      <div className="anatomy-label-anchor anatomy-liver-anchor" ref={liverLabel} aria-hidden="true"><span className="anatomy-label anatomy-label-liver">Liver<i /></span></div>
      <div className="anatomy-figure-footer"><span>Illustrative anatomy</span>{ready && <span className="anatomy-drag-hint"><MoveHorizontal size={13} aria-hidden="true" />Drag to explore</span>}</div>
      <div className="anatomy-view-controls" aria-label="3D view controls">
        <button type="button" onClick={() => rotate(-1)} disabled={!ready || unavailable} aria-label="Rotate view left"><RotateCcw size={15} aria-hidden="true" /></button>
        <button type="button" onClick={() => setPaused(value => !value)} disabled={!ready || reducedMotion || unavailable} aria-label={reducedMotion ? 'Automatic motion disabled by your motion preference' : paused ? 'Resume automatic motion' : 'Pause automatic motion'} aria-pressed={paused || reducedMotion}>{paused || reducedMotion ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}</button>
        <button type="button" onClick={() => rotate(1)} disabled={!ready || unavailable} aria-label="Rotate view right"><RotateCw size={15} aria-hidden="true" /></button>
      </div>
    </div>
    <div className="anatomy-focus-tabs" role="group" aria-label="Explore health focus">
      {focuses.map(option => <button key={option.id} type="button" aria-pressed={focus === option.id} onClick={() => { controls.current.turn = 0; setFocus(option.id) }}><span aria-hidden="true" />{option.label}</button>)}
    </div>
    <div className="anatomy-focus-copy" aria-live="polite"><div><p>{selected.title}</p><span>{selected.description}</span></div><Link to="/health-library" search={{ topic: focus === 'body' ? 'all' : 'digestive' }} aria-label={`Explore ${focus === 'body' ? 'all' : focus === 'liver' ? 'liver' : 'digestive'} health videos`}><ArrowUpRight size={19} aria-hidden="true" /></Link></div>
  </div>
}
