import { ArrowUpRight, Building2, HeartHandshake, Store, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import ExampleDesigns from '../components/ExampleDesigns'
import { formatUsd, tier1 } from '../lib/pricing'
import './BusinessNetwork.css'

const categories = [
  { title: 'Professional Services', description: 'Consultants, specialists and independent professionals.', icon: Building2 },
  { title: 'Retail & Shopping', description: 'Independent stores, products and local collections.', icon: Store },
  { title: 'Services & Lifestyle', description: 'Wellness, lifestyle and everyday service businesses.', icon: HeartHandshake },
  { title: 'Creative & Digital', description: 'Designers, creatives and online service providers.', icon: Users },
]

export default function BusinessNetwork() {
  return (
    <main className="network-page">
      <section className="network-hero">
        <div className="container network-hero-inner">
          <p className="network-kicker">Humenera Business Network</p>
          <h1>Discover independent businesses.<br /><em>Connect and grow together.</em></h1>
          <p>Every Tier 1 business gets its own page on a Humenera subdomain and a place in the network, with no domain to buy.</p>
        </div>
      </section>
      <section className="section network-categories">
        <div className="container">
          <div className="network-section-heading"><div><p className="network-kicker">Business categories</p><h2>Find the right connection.</h2></div><p>Explore, discover and connect with independent businesses.</p></div>
          <div className="network-category-grid">
            {categories.map(({ title, description, icon: Icon }, index) => (
              <article key={title}><div><span><Icon size={20} /></span><span>{`0${index + 1}`}</span></div><h3>{title}</h3><p>{description}</p><Link to="/pricing">Join with Tier 1 <ArrowUpRight size={15} /></Link></article>
            ))}
          </div>
        </div>
      </section>
      <ExampleDesigns
        id="network-designs"
        title="How a listed business can look."
        copy="Every business in the network gets its own site on a Humenera address. Here are a few styles we build."
      />
      <section className="network-join"><div className="container network-join-inner"><div><p className="network-kicker">Join the network</p><h2>Get listed from {formatUsd(tier1.monthlyUsd)} a month.</h2></div><Link className="button button-primary" to="/pricing">See Tier 1 Starter <ArrowUpRight size={16} /></Link></div></section>
    </main>
  )
}
