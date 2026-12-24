import { ArrowUpRight, Cloud, Globe, Mail, ShoppingBag, SearchCheck, Settings, CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import ExampleDesigns from '../components/ExampleDesigns'
import './DigitalSolutions.css'

const categories = [
  { title: 'Website Hosting', description: 'Host your site on a Humenera subdomain (no domain to buy) or on the Humenera platform.', icon: Cloud, to: '/shop?c=monthly' },
  { title: 'Business Websites', description: 'An individual one-page or multi-page online presence.', icon: Globe, to: '/pricing' },
  { title: 'Online Shops', description: 'Digital catalogues and online selling solutions.', icon: ShoppingBag, to: '/shop?c=ecommerce' },
  { title: 'Email Hosting', description: 'Business email on your Humenera subdomain or your own domain.', icon: Mail, to: '/shop?c=email' },
  { title: 'Payment Integrations', description: 'Connect suitable third-party payment facilities.', icon: CreditCard, to: '/shop?c=ecommerce' },
  { title: 'SEO & Analytics', description: 'Improve discovery and understand website performance.', icon: SearchCheck, to: '/shop?c=seo' },
  { title: 'Website Maintenance', description: 'Updates, checks and agreed ongoing assistance.', icon: Settings, to: '/shop?c=updates' },
]

export default function DigitalSolutions() {
  return (
    <main className="digital-solutions-page">
      <section className="digital-hero">
        <div className="container digital-hero-inner">
          <p className="digital-kicker">Digital Solutions</p>
          <h1>A digital foundation built<br /><em>around your business.</em></h1>
          <p>Start with what you need today and expand your online presence as your business grows.</p>
          <Link className="button button-primary" to="/pricing">Build a digital solution <ArrowUpRight size={16} /></Link>
        </div>
      </section>
      <section className="section digital-categories">
        <div className="container">
          <div className="digital-section-heading">
            <div><p className="digital-kicker">Digital categories</p><h2>Choose the right infrastructure.</h2></div>
            <p>Once-off work and monthly services are priced separately, in US dollars.</p>
          </div>
          <div className="digital-category-grid">
            {categories.map(({ title, description, icon: Icon, to }, index) => (
              <article key={title}>
                <div className="digital-category-top"><span><Icon size={20} /></span><span>{`0${index + 1}`}</span></div>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link to={to}>See prices <ArrowUpRight size={15} /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ExampleDesigns
        title="Websites and shops we design."
        copy="Brand sites, online shops and booking sites, built for phones first and hosted on your own Humenera address."
      />
    </main>
  )
}
