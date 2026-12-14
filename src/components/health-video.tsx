import { useState } from 'react'
import { ArrowUpRight, Camera } from 'lucide-react'
import { displayDate, topics } from '@/lib/business'
import type { BusinessPhoto, HealthVideo } from '@/lib/business'

export function SourceImage({ photo, alt, eager = false, className = '' }: { photo: BusinessPhoto; alt?: string; eager?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className={`flex min-h-48 items-center justify-center bg-mist p-6 text-center text-sm text-ink ${className}`}><span>Image unavailable.<br />Visit the original post below.</span></div>
  return <img src={photo.src} alt={alt || photo.alt} width={photo.width} height={photo.height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} className={className} onError={() => setFailed(true)} />
}

export function FeaturedReel({ video }: { video: HealthVideo }) {
  return <article className="featured-reel"><div className="flex items-center justify-between gap-3 px-5 py-4 text-[11px] font-medium tracking-wide text-white"><span className="flex items-center gap-2"><Camera size={14} aria-hidden="true" /> DOCTOR EXPLAINS</span><span className="rounded-full border border-white/30 px-2.5 py-1 text-[10px]">IN TAMIL</span></div><a href={video.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Watch on Instagram: ${video.title}`} className="featured-poster">{video.poster && <SourceImage photo={video.poster} alt={`${video.title} — COGS Centre reel cover`} eager className="block aspect-[9/16] h-auto w-full object-contain" />}</a><div className="px-5 pb-5 pt-4"><p className="text-[10px] tracking-widest text-white/55">A CLOSER LOOK AT YOUR HEALTH</p><h2 className="mt-2 text-lg font-medium leading-snug text-white">{video.title}</h2><a href={video.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-between gap-3 border-t border-white/20 pt-3 text-xs text-lime">Watch on Instagram <ArrowUpRight size={17} aria-hidden="true" /></a></div></article>
}

export function VideoCard({ video }: { video: HealthVideo }) {
  const label = topics.find(topic => topic.id === video.topic)?.label
  return <article className="video-card min-w-0"><div className="video-image-wrap">{video.src ? <video controls playsInline preload="metadata" poster={video.poster?.src} className="aspect-[9/16] w-full object-contain" aria-label={video.title}><source src={video.src} /><p>Your browser cannot play this video. <a href={video.sourceUrl}>Watch on Instagram</a>.</p></video> : <a href={video.sourceUrl} target="_blank" rel="noreferrer" className="group relative block" aria-label={`Watch on Instagram: ${video.title}`}>{video.poster && <SourceImage photo={video.poster} alt={`${video.title} — COGS Centre reel cover`} className="block aspect-[9/16] h-auto w-full object-contain transition-opacity group-hover:opacity-90" />}<span className="video-platform"><Camera size={13} aria-hidden="true" /> TAMIL · INSTAGRAM <ArrowUpRight size={14} aria-hidden="true" /></span></a>}</div><div className="pt-5"><div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-wider"><span className="text-blue">{label}</span>{video.publishedAt && <time className="text-slate" dateTime={video.publishedAt}>{displayDate(video.publishedAt)}</time>}</div><h2 className="mt-3 text-[21px] font-semibold leading-snug tracking-tight"><a href={video.sourceUrl} target="_blank" rel="noreferrer">{video.title}</a></h2><p className="mt-3 text-sm leading-6 text-slate">{video.summary}</p><a className="text-link mt-4" href={video.sourceUrl} target="_blank" rel="noreferrer">Watch on Instagram <ArrowUpRight size={15} aria-hidden="true" /></a></div></article>
}
