import { createFileRoute, Link, stripSearchParams } from '@tanstack/react-router'
import { ArrowUpRight, Camera, BookOpen } from 'lucide-react'
import { clinic, isTopic, topics, videos } from '@/lib/business'
import type { Topic } from '@/lib/business'
import { VideoCard } from '@/components/health-video'
import { ContactBand } from '@/components/site-shell'

const defaults: { topic: Topic } = { topic: 'all' }
export const Route = createFileRoute('/health-library')({
  validateSearch: (search: Record<string, unknown>): { topic: Topic } => ({ topic: isTopic(search.topic) ? search.topic : defaults.topic }),
  search: { middlewares: [stripSearchParams(defaults)] },
  component: HealthLibrary,
})

function HealthLibrary() {
  const { topic } = Route.useSearch()
  const shown = topic === 'all' ? videos : videos.filter(video => video.topic === topic)
  return <main id="main">
    <section className="page-intro"><div className="site-width py-15 md:py-21"><div className="grid items-end gap-7 md:grid-cols-[1.3fr_1fr]"><div><p className="eyebrow text-blue">COGS HEALTH LIBRARY</p><h1 className="page-title mt-5">Good questions.<br /><span className="text-blue">Clearer answers.</span></h1></div><div className="max-w-96 md:justify-self-end"><p className="text-[15px] leading-7 text-slate">Health, explained in Tamil by {clinic.doctor}. Explore weight, digestive health, surgery recovery and everyday wellbeing, one conversation at a time.</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-blue"><Camera size={16} aria-hidden="true" />Original videos on Instagram</span></div></div></div></section>
    <section className="site-width pb-20 pt-9 md:pb-26" aria-label="Browse health videos">
      <nav className="topic-nav" aria-label="Filter videos by topic">{topics.map(option => <Link key={option.id} to="/health-library" search={{ topic: option.id }} resetScroll={false} aria-current={topic === option.id ? 'page' : undefined} className={`topic-button ${topic === option.id ? 'topic-active' : ''}`}>{option.label}</Link>)}</nav>
      <div className="mb-8 mt-7 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate" role="status" aria-live="polite">{shown.length} {shown.length === 1 ? 'video' : 'videos'} · {topics.find(option => option.id === topic)?.label}</p><p className="text-[11px] text-slate">Watch the full explanations on Instagram <ArrowUpRight size={12} className="ml-1 inline" aria-hidden="true" /></p></div>
      {shown.length ? <div className="library-grid">{shown.map(video => <VideoCard key={video.id} video={video} />)}</div> : <div className="border border-line bg-mist px-6 py-15 text-center"><BookOpen size={30} className="mx-auto text-blue" aria-hidden="true" /><h2 className="mt-4 text-xl font-semibold">Explore another health topic</h2><p className="mt-3 text-sm text-slate">There are no videos in this topic yet.</p><Link to="/health-library" search={{ topic: 'all' }} className="button button-blue mt-6">View all videos</Link></div>}
      <aside className="library-note mt-14"><BookOpen size={22} className="shrink-0 text-blue" aria-hidden="true" /><div><h2 className="text-sm font-semibold">Helpful information. Not a personal diagnosis.</h2><p className="mt-2 max-w-3xl text-xs leading-6 text-slate">These videos are for general medical awareness. Individual needs, treatment and recovery vary. Follow your treating doctor’s advice. A video cannot confirm or rule out a condition. The full videos open on Instagram; you may need to sign in there.</p><p className="mt-2 text-xs leading-6 text-slate">Have a question about your own health? <Link to="/visit" className="font-semibold text-blue underline underline-offset-4">Speak with the clinic.</Link></p></div></aside>
    </section>
    <ContactBand />
  </main>
}
