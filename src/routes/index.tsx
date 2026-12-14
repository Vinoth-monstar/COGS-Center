import { useEffect, useRef } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, HeartPulse, Phone, Activity, Stethoscope, Sprout, ArrowDown } from 'lucide-react'
import { clinic, previewVideos } from '@/lib/business'
import { VideoCard } from '@/components/health-video'
import { ContactBand } from '@/components/site-shell'
import { AnatomyExperience } from '@/components/anatomy-experience'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const page = useRef<HTMLElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animations: Animation[] = []
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return
      animations.push(entry.target.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' }))
      observer.unobserve(entry.target)
    }), { threshold: .10 })
    page.current?.querySelectorAll('.home-reveal').forEach(element => observer.observe(element))
    return () => { observer.disconnect(); animations.forEach(animation => animation.cancel()) }
  }, [])

  return <main id="main" ref={page}>
    <section className="anatomy-hero" aria-labelledby="home-heading">
      <div className="site-width anatomy-hero-grid">
        <div className="anatomy-hero-copy">
          <p className="anatomy-eyebrow"><span aria-hidden="true" />OBESITY & GASTRO CARE · CHENNAI</p>
          <h1 id="home-heading">Better health.<br /><em>From within.</em></h1>
          <p className="anatomy-hero-description">Your body has a story. Let’s understand it together. Thoughtful obesity and gastro care, and clear conversations about the health of you and your family.</p>
          <div className="anatomy-hero-actions"><a href={clinic.callHref} className="button anatomy-primary"><Phone size={15} aria-hidden="true" />Let’s talk about your health<ArrowUpRight size={17} aria-hidden="true" /></a><Link to="/health-library" search={{ topic: 'all' }} className="anatomy-secondary">Explore health guidance<ArrowRight size={16} aria-hidden="true" /></Link></div>
          <div className="anatomy-doctor-intro"><span className="anatomy-doctor-icon"><Stethoscope size={21} strokeWidth={1.5} aria-hidden="true" /></span><div><p>Guidance from {clinic.doctor}</p><span>In Tamil. For a little more clarity.</span></div></div>
          <a href="#care-heading" className="anatomy-scroll-link"><span><ArrowDown size={15} aria-hidden="true" /></span>Good care starts with understanding</a>
        </div>
        <AnatomyExperience />
      </div>
      <nav className="anatomy-care-nav site-width" aria-label="Explore health topics">
        <Link to="/health-library" search={{ topic: 'weight' }}><Activity size={22} strokeWidth={1.5} aria-hidden="true" /><div><span>01 / WEIGHT & NUTRITION</span><strong>A fuller picture of you</strong></div><ArrowUpRight size={19} aria-hidden="true" /></Link>
        <Link to="/health-library" search={{ topic: 'digestive' }}><Stethoscope size={22} strokeWidth={1.5} aria-hidden="true" /><div><span>02 / DIGESTIVE HEALTH</span><strong>Feel more informed</strong></div><ArrowUpRight size={19} aria-hidden="true" /></Link>
        <Link to="/health-library" search={{ topic: 'recovery' }}><HeartPulse size={22} strokeWidth={1.5} aria-hidden="true" /><div><span>03 / AFTER SURGERY</span><strong>Your recovery, understood</strong></div><ArrowUpRight size={19} aria-hidden="true" /></Link>
      </nav>
    </section>

    <section className="home-reveal site-width section-space grid gap-12 lg:grid-cols-[.95fr_1.05fr] lg:gap-24" aria-labelledby="care-heading"><div><p className="eyebrow text-blue">START WITH UNDERSTANDING</p><h2 id="care-heading" className="section-title mt-5">Your questions.<br />A good place<br />to start.</h2><p className="mt-6 max-w-88 text-sm leading-7 text-slate">Health decisions can feel overwhelming. Explore straightforward explanations about the things that matter to you, then talk to your doctor about your own needs.</p><Link to="/visit" className="text-link mt-7">A conversation with COGS <ArrowRight size={16} aria-hidden="true" /></Link></div><div className="min-w-0">
      <Link to="/health-library" search={{ topic: 'weight' }} className="care-row"><span className="pt-1 text-[11px] text-blue">01</span><div><h3 className="text-xl font-semibold tracking-tight">Look beyond the weighing scale</h3><p className="mt-2 text-sm leading-6 text-slate">Body composition, nutrition and a fuller picture of weight health.</p></div><ArrowUpRight size={20} aria-hidden="true" /></Link>
      <Link to="/health-library" search={{ topic: 'digestive' }} className="care-row"><span className="pt-1 text-[11px] text-blue">02</span><div><h3 className="text-xl font-semibold tracking-tight">Understand your digestive health</h3><p className="mt-2 text-sm leading-6 text-slate">A closer look at liver health and questions to discuss with your doctor.</p></div><ArrowUpRight size={20} aria-hidden="true" /></Link>
      <Link to="/health-library" search={{ topic: 'recovery' }} className="care-row"><span className="pt-1 text-[11px] text-blue">03</span><div><h3 className="text-xl font-semibold tracking-tight">Make sense of life after surgery</h3><p className="mt-2 text-sm leading-6 text-slate">Food, movement and recovery after appendix, hernia and gallbladder surgery.</p></div><ArrowUpRight size={20} aria-hidden="true" /></Link>
      <Link to="/health-library" search={{ topic: 'wellbeing' }} className="care-row"><span className="pt-1 text-[11px] text-blue">04</span><div><h3 className="text-xl font-semibold tracking-tight">Be informed about everyday wellbeing</h3><p className="mt-2 text-sm leading-6 text-slate">Healthy ageing, medicine safety and the questions to ask about IV therapy.</p></div><ArrowUpRight size={20} aria-hidden="true" /></Link>
    </div></section>

    <section className="home-reveal doctor-bar" aria-labelledby="doctor-heading"><div className="site-width grid items-center gap-7 py-10 md:grid-cols-[1fr_1.2fr_auto]"><div className="flex items-center gap-5"><span className="doctor-monogram"><Stethoscope size={27} strokeWidth={1.4} aria-hidden="true" /></span><div><p className="eyebrow text-lime">MEET THE VOICE BEHIND THE GUIDANCE</p><h2 id="doctor-heading" className="mt-2 text-2xl font-semibold tracking-tight">{clinic.doctor}</h2></div></div><p className="text-sm leading-7 text-white/75">From body composition to recovery after surgery, explore practical explanations in Tamil for you and your family.</p><Link to="/health-library" search={{ topic: 'all' }} className="button button-lime justify-self-start">Doctor explains <ArrowUpRight size={17} aria-hidden="true" /></Link></div></section>

    <section className="home-reveal site-width section-space" aria-labelledby="video-heading"><div className="mb-10 flex flex-wrap items-end justify-between gap-6"><div><p className="eyebrow text-blue">THE HEALTH LIBRARY</p><h2 id="video-heading" className="section-title mt-4">A little clarity.<br />A healthier perspective.</h2></div><div className="max-w-75"><p className="mb-4 text-sm leading-6 text-slate">Real questions. Useful explanations.<br />Health awareness in Tamil, from COGS.</p><Link to="/health-library" search={{ topic: 'all' }} className="text-link">Explore all videos <ArrowRight size={17} aria-hidden="true" /></Link></div></div><div className="grid min-w-0 gap-x-8 gap-y-11 sm:grid-cols-3">{previewVideos.map(video => <VideoCard key={video.id} video={video} />)}</div><p className="mt-9 flex items-start gap-2.5 border-t border-line pt-5 text-xs leading-6 text-slate"><Sprout className="mt-1 shrink-0 text-blue" size={16} aria-hidden="true" />These videos offer general health awareness. Your care should always be guided by your own doctor.</p></section>
    <ContactBand />
  </main>
}
