import { SitePage } from '@/components/site-page'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, ArrowUpRight, HeartPulse, Leaf, MapPin, MoveUpRight, Phone, Play, Scale, Stethoscope } from 'lucide-react'
import { clinic, featuredVideo, previewVideos, topics } from '@/lib/business'
import type { Topic } from '@/lib/business'
import { SourceImage } from '@/components/health-video'
import { AnatomyExperience } from '@/components/anatomy-experience'

export const Route = createFileRoute('/')({ component: Home })

const careTopics = [
  { topic: 'weight', name: 'Weight & nutrition', description: 'Body composition, food choices and health beyond BMI.', icon: Scale },
  { topic: 'digestive', name: 'Digestive health', description: 'Liver health and questions to discuss with your doctor.', icon: Stethoscope },
  { topic: 'recovery', name: 'After surgery', description: 'Food, movement and everyday life during recovery.', icon: HeartPulse },
  { topic: 'wellbeing', name: 'Everyday wellbeing', description: 'Healthy ageing, medicine safety and preventive habits.', icon: Leaf },
] satisfies { topic: Topic; name: string; description: string; icon: typeof Scale }[]

function DoctorBanner() {
  return <section className="doctor-banner" aria-labelledby="doctor-banner-title">
    <div className="doctor-banner-layout site-width">
      <div className="doctor-banner-copy">
        <p className="doctor-banner-place"><MapPin size={14} aria-hidden="true" />{clinic.location}</p>
        <h1 id="doctor-banner-title">Obesity &amp;<br /><em>gastro care.</em></h1>
        <p className="doctor-banner-name">{clinic.doctor}</p>
        <div className="doctor-banner-actions">
          <a href={clinic.callHref}><Phone size={15} aria-hidden="true" />Call the clinic</a>
          <a href="#illustrated-guide">Explore the book <ArrowDown size={15} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="doctor-banner-photo">
        <img src="/cogs-centre.jpg" width="1200" height="630" alt={clinic.doctor + ' at COGS Centre'} fetchPriority="high" />
      </div>
    </div>
  </section>
}

function CareGuide() {
  return <section className="home-care" aria-labelledby="care-heading">
    <div className="site-width care-layout">
      <div className="care-intro" data-reveal>
        <h2 id="care-heading" className="home-display">What brings<br /><em>you in?</em></h2>
        <p>Choose a topic to explore the clinic’s Tamil health guides before or after your visit.</p>
      </div>
      <div className="care-directory">
        {careTopics.map(({ topic, name, description, icon: Icon }) =>
          <Link key={topic} to="/health-library" search={{ topic }} className="care-entry" data-reveal>
            <span className="care-symbols" aria-hidden="true"><Icon size={25} strokeWidth={1.25} /><ArrowUpRight size={17} /></span>
            <h3>{name}</h3><p>{description}</p>
          </Link>
        )}
      </div>
    </div>
  </section>
}

function HealthJournal() {
  const featured = featuredVideo
  if (!featured) return null
  const useScalePhoto = featured.title.includes('BMI')
  return <section className="home-journal" aria-labelledby="video-heading">
    <div className="site-width">
      <div className="journal-heading" data-reveal>
        <div><p className="home-kicker">Tamil health library</p>
          <h2 id="video-heading" className="home-display">{clinic.doctor} <em>explains.</em></h2></div>
        <Link className="home-text-link" to="/health-library" search={{ topic: 'all' }}>Browse all videos <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="journal-layout">
        <article className="journal-feature" data-reveal>
          <a className="journal-cover" href={featured.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Watch on Instagram: ${featured.title}`}>
            {useScalePhoto
              ? <img src="/editorial/body-composition.svg" width={1050} height={700} alt="" loading="lazy" />
              : featured.poster && <SourceImage photo={featured.poster} />}
            <span className="journal-play"><Play size={14} fill="currentColor" aria-hidden="true" />Watch on Instagram</span>
          </a>
          <div className="journal-feature-copy">
            <p className="home-kicker">{topics.find(topic => topic.id === featured.topic)?.label}</p>
            <h3><a href={featured.sourceUrl} target="_blank" rel="noreferrer">{featured.title}</a></h3>
            <p>{featured.summary}</p>
          </div>
        </article>
        <div className="journal-list">
          {previewVideos.map(video => <article key={video.id}>
            <a className="journal-entry" data-reveal href={video.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Watch on Instagram: ${video.title}`}>
              {video.poster && <div className="journal-thumb"><SourceImage photo={video.poster} alt={`Reel cover for ${video.title}`} /></div>}
              <div className="journal-details">
                <p className="home-kicker">{topics.find(topic => topic.id === video.topic)?.label}</p>
                <h3>{video.title}</h3><span className="journal-watch"><Play size={11} aria-hidden="true" />Watch in Tamil</span>
              </div>
              <ArrowUpRight className="journal-go" size={16} aria-hidden="true" />
            </a>
          </article>)}
        </div>
      </div>
    </div>
  </section>
}

function VisitClinic() {
  return <section className="home-visit" aria-labelledby="contact-heading">
    <div className="visit-layout site-width" data-reveal>
      <div>
        <p className="home-kicker"><MapPin size={14} aria-hidden="true" />{clinic.location || 'Chennai'}</p>
        <h2 id="contact-heading" className="home-display">Visit <em>COGS Centre.</em></h2>
        <p className="visit-intro">Call to ask about consultation availability, fees and a convenient time to visit.</p>
        <a className="visit-call" href={clinic.callHref}><Phone size={16} aria-hidden="true" />{clinic.phone || 'Contact the clinic'}</a>
      </div>
      <div className="visit-address">
        <h3>Find the clinic</h3>
        {clinic.address && <address>{clinic.address}</address>}
        <div className="visit-links">
          {clinic.directions && <a href={clinic.directions} target="_blank" rel="noreferrer">Get directions <MoveUpRight size={14} aria-hidden="true" /></a>}
          <Link to="/visit">Plan your visit <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </div>
  </section>
}

function Home() {
  return <SitePage className="cogs-home">
    <DoctorBanner />
    <AnatomyExperience />
    <CareGuide />
    <HealthJournal />
    <VisitClinic />
  </SitePage>
}
