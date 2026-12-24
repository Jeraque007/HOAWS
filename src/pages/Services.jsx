import { ArrowUpRight, BriefcaseBusiness, ClipboardList, GraduationCap, Megaphone, Palette, Share2, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services } from '../lib/site'
import './Services.css'

// Icon and where "explore" goes for each service in src/lib/site.js, by number.
// Services that are not sold as fixed-price shop items go to the quote form.
const serviceLinks = {
  '01': { icon: ClipboardList, to: '/quote', label: 'Request a quote' },
  '02': { icon: BriefcaseBusiness, to: '/shop?c=website-build', label: 'See website prices' },
  '03': { icon: Palette, to: '/shop?c=branding', label: 'See branding prices' },
  '04': { icon: Megaphone, to: '/shop?c=advertising-content', label: 'See advertising prices' },
  '05': { icon: Share2, to: '/shop?c=social-media', label: 'See social media prices' },
  '06': { icon: Wrench, to: '/quote', label: 'Request a quote' },
  '07': { icon: GraduationCap, to: '/shop?c=coaching', label: 'See coaching prices' },
}

export default function Services() {
  return (
    <main className="services-page">
      <section className="services-hero">
        <div className="container services-hero-inner">
          <p className="services-kicker">Humenera Services</p>
          <h1>Professional help for the work<br /><em>behind your business.</em></h1>
          <p>Choose an individual service or build a combination that fits your needs, budget and level of involvement. All prices are in US dollars.</p>
          <Link className="button button-primary" to="/shop">Browse the shop <ArrowUpRight size={16} /></Link>
        </div>
      </section>
      <section className="section services-categories">
        <div className="container">
          <div className="services-section-heading">
            <div><p className="services-kicker">Main categories</p><h2>Support where you need it.</h2></div>
            <p>Every service can be delivered DIY, assisted or managed.</p>
          </div>
          <div className="services-card-grid">
            {services.map(service => {
              const { icon: Icon, to, label } = serviceLinks[service.number] || serviceLinks['01']
              return (
                <article className="services-card" key={service.number}>
                  <div className="services-card-heading"><span className="services-card-icon"><Icon size={20} aria-hidden="true" /></span><span className="services-number">{service.number}</span></div>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <details>
                    <summary>What&apos;s included ({service.tags.length})</summary>
                    <ul>{service.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
                  </details>
                  <Link to={to}>{label} <ArrowUpRight size={15} aria-hidden="true" /></Link>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}
