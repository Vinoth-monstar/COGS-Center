import { useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, ArrowRight, Menu, Phone, MapPin, HeartPulse } from 'lucide-react'
import { clinic, mediaCredits } from '@/lib/business'

export function Wordmark({ light = false }: { light?: boolean }) {
  return <span className={`wordmark ${light ? 'text-white' : 'text-ink'}`}><span className="wordmark-name">COGS<span className={light ? 'text-lime' : 'text-blue'}>˙</span></span><span className="wordmark-detail">CENTRE<span>CHENNAI</span></span></span>
}

export function SiteHeader() {
  const menuRef = useRef<HTMLDetailsElement>(null)
  const closeMenu = () => { if (menuRef.current) menuRef.current.open = false }
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="topline"><div className="site-width flex items-center justify-between gap-4 py-2.5"><span className="flex items-center gap-2"><MapPin size={12} aria-hidden="true" />{clinic.location || clinic.name}</span><span className="hidden sm:inline">A conversation is a good place to start.</span><a href={clinic.social} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-white hover:text-lime">Instagram <ArrowUpRight size={13} aria-hidden="true" /></a></div></div>
    <header className="site-header"><div className="site-width flex min-h-23 items-center justify-between gap-5">
      <Link to="/" aria-label={`${clinic.name} home`} onClick={closeMenu}><Wordmark /></Link>
      <nav className="hidden items-center gap-9 text-sm font-medium md:flex" aria-label="Main navigation">
        <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: 'nav-current' }} className="nav-link">Home</Link>
        <Link to="/health-library" search={{ topic: 'all' }} activeProps={{ className: 'nav-current' }} className="nav-link">Health library</Link>
        <Link to="/visit" activeProps={{ className: 'nav-current' }} className="nav-link">Visit COGS</Link>
      </nav>
      <div className="flex items-center gap-3">
        <a href={clinic.callHref} aria-label={clinic.phone ? 'Call the clinic' : 'Get in touch with the clinic'} className="button button-blue header-call"><Phone size={15} aria-hidden="true" /><span>{clinic.phone ? 'Call the clinic' : 'Get in touch'}</span><ArrowUpRight size={16} className="hidden lg:block" aria-hidden="true" /></a>
        <details ref={menuRef} className="mobile-menu md:hidden"><summary aria-label="Open navigation menu"><Menu size={23} aria-hidden="true" /></summary><nav aria-label="Mobile navigation" className="mobile-menu-panel"><Link to="/" onClick={closeMenu}>Home <ArrowUpRight size={17} /></Link><Link to="/health-library" search={{ topic: 'all' }} onClick={closeMenu}>Health library <ArrowUpRight size={17} /></Link><Link to="/visit" onClick={closeMenu}>Visit COGS <ArrowUpRight size={17} /></Link><a href={clinic.social} target="_blank" rel="noreferrer" onClick={closeMenu}>Instagram <ArrowUpRight size={17} /></a></nav></details>
      </div>
    </div></header>
  </>
}

export function ContactBand() {
  return <section className="contact-band" aria-labelledby="contact-heading"><div className="site-width grid items-center gap-9 py-14 md:grid-cols-[1.2fr_1fr] md:py-19"><div><p className="eyebrow text-blue">YOUR NEXT STEP</p><h2 id="contact-heading" className="section-title mt-4">Let’s talk about<br />your health.</h2></div><div className="md:justify-self-end"><p className="max-w-sm text-base leading-7 text-slate">For consultation enquiries, speak with the clinic. We’re here in {clinic.location || 'Chennai'}.</p><div className="mt-7 flex flex-wrap gap-3"><a href={clinic.callHref} className="button button-blue"><Phone size={16} aria-hidden="true" />{clinic.phone || 'Contact COGS'}<ArrowUpRight size={17} aria-hidden="true" /></a><Link to="/visit" className="button button-outline">Plan your visit <ArrowRight size={17} aria-hidden="true" /></Link></div></div></div></section>
}

export function SiteFooter() {
  return <footer className="site-footer bg-ink text-white"><div className="site-width"><div className="footer-main grid gap-10 border-b border-white/15 py-15 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
    <div><Link to="/" aria-label={`${clinic.name} home`}><Wordmark light /></Link><p className="mt-6 max-w-xs text-sm leading-6 text-white/65">{clinic.fullName}.<br />Clearer understanding. Thoughtful conversations about your health.</p></div>
    <div><h2 className="eyebrow text-white/55">EXPLORE</h2><nav className="mt-5 flex flex-col items-start gap-3 text-sm" aria-label="Footer navigation"><Link to="/">Home</Link><Link to="/health-library" search={{ topic: 'all' }}>Health library</Link><Link to="/visit">Visit COGS</Link><a href={clinic.social} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">Follow on Instagram <ArrowUpRight size={14} aria-hidden="true" /></a></nav></div>
    <div className="footer-find"><h2 className="eyebrow text-white/55">FIND US</h2>{clinic.address && <address className="mt-5 max-w-xs text-sm not-italic leading-6 text-white/80">{clinic.address}</address>}{clinic.phone && <a href={clinic.callHref} className="mt-4 inline-flex items-center gap-2 text-base font-medium text-lime"><Phone size={15} aria-hidden="true" />{clinic.phone}</a>}</div>
  </div><div className="flex flex-col justify-between gap-5 border-b border-white/15 py-6 text-xs leading-6 text-white/60 sm:flex-row"><p className="max-w-3xl">Health content is for general awareness, not a diagnosis or personal medical advice. Follow your treating doctor’s guidance. For a medical emergency, seek urgent care rather than waiting for a message reply.</p><span className="flex shrink-0 items-center gap-2 self-start text-white/70"><HeartPulse size={15} aria-hidden="true" /> Health, better understood.</span></div><div className="flex flex-wrap items-start justify-between gap-4 py-6 text-[11px] text-white/50"><span>© {clinic.name}</span><details className="credit-details"><summary>Media credits</summary><p className="mt-2 max-w-xs text-right">Clinic photographs and reel covers: {mediaCredits.join('; ')}. Original posts are linked with each image and video.</p></details></div></div></footer>
}
