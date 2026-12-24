import { ArrowUpRight, Check, Compass, Layers3, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import businessPreview from '../assets/business-b.webp'
import './About.css'

const ecosystem = [
  {
    icon: Compass,
    title: 'Find what you need',
    copy: 'Explore practical services, digital solutions and useful business resources.',
  },
  {
    icon: Layers3,
    title: 'Choose how it works',
    copy: 'Do it yourself, work alongside Humenera or ask us to manage the agreed work.',
  },
  {
    icon: UsersRound,
    title: 'Grow in good company',
    copy: 'Connect with independent businesses and build your online presence at your pace.',
  },
]

export default function About() {
  return (
    <main className="about-platform-page">
      <section className="about-platform-hero">
        <div className="container">
          <p className="about-platform-kicker">About Humenera</p>
          <h1>Business support,<br /><span>connected around you.</span></h1>
          <p>
            Humenera brings practical business services, digital solutions, useful resources and a
            network of independent businesses together in one accessible platform.
          </p>
        </div>
      </section>

      <section className="section about-platform-intro">
        <div className="container about-platform-grid">
          <div className="about-platform-copy">
            <p className="about-platform-kicker">Who we are</p>
            <h2>Human support.<br /><span>Online solutions.</span></h2>
            <p>
              Founded by Sylvana Ellis, Humenera is built to help businesses get the right support
              without having to piece together every service on their own.
            </p>
            <p>
              From administration and creative work to websites, online shops, training and
              business guidance, we bring useful expertise together around your needs.
            </p>
            <Link className="button button-primary" to="/services">
              Explore our services <ArrowUpRight size={16} />
            </Link>
          </div>
          <figure className="about-platform-image">
            <img src={businessPreview} alt="Example of a business website supported by digital solutions" loading="lazy" decoding="async" />
            <figcaption>Independent identity. Connected support.</figcaption>
          </figure>
        </div>
      </section>

      <section className="section about-platform-ecosystem">
        <div className="container">
          <div className="about-platform-heading">
            <p className="about-platform-kicker">How the ecosystem works</p>
            <h2>One platform.<br /><span>Many ways to move forward.</span></h2>
            <p>Start where you are, choose the level of support that suits you, and build from there.</p>
          </div>
          <div className="about-ecosystem-grid">
            {ecosystem.map(({ icon: Icon, title, copy }, index) => (
              <article className="about-ecosystem-card" key={title}>
                <span className="about-ecosystem-number">{`0${index + 1}`}</span>
                <span className="about-ecosystem-icon"><Icon size={21} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-platform-offer">
        <div className="container about-platform-offer-inner">
          <div>
            <p className="about-platform-kicker">What we offer</p>
            <h2>Practical help for the work behind your business.</h2>
          </div>
          <ul>
            {['Business services and administration', 'Websites and digital infrastructure', 'Business network and visibility', 'Guides, templates and operating procedures'].map(item => (
              <li key={item}><Check size={16} aria-hidden="true" />{item}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="about-platform-cta">
        <div className="container about-platform-cta-inner">
          <h2>Let&apos;s find the right support for your business.</h2>
          <Link className="button button-primary" to="/contact">Talk to Humenera <ArrowUpRight size={16} /></Link>
        </div>
      </section>
    </main>
  )
}
