import { ArrowRight, BookOpen, Check, Globe2, Layers3, Network, ShoppingBag, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import AddToCartButton from '../components/AddToCartButton'
import ShowcaseVideo from '../components/ShowcaseVideo'
import { packageProducts, priceLabel, tier1 } from '../lib/pricing'
import './Home.css'

const steps = [
  { icon: Globe2, title: 'Get your address', text: `Choose a name and go live on yourbusiness.humenera.com. No domain to buy, from $${tier1.monthlyUsd} a month.` },
  { icon: Sparkles, title: 'Look the part', text: 'Add a logo, pages, social posts and adverts from fixed US-dollar prices, or ask us to quote.' },
  { icon: Network, title: 'Get discovered', text: 'Join the Humenera Business Network and connect with customers and other independent businesses.' },
]

const explore = [
  { icon: Layers3, title: 'Services', text: 'Admin, websites, branding, marketing, social media and coaching.', to: '/services' },
  { icon: Globe2, title: 'Digital Solutions', text: 'Hosting, email, online shops, payments, SEO and maintenance.', to: '/digital-solutions' },
  { icon: Users, title: 'Business Network', text: 'Discover and connect with independent businesses.', to: '/business-network' },
  { icon: BookOpen, title: 'SOP Library', text: 'Free guides, templates and checklists for running your business.', to: '/sop-library' },
]

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="container home-hero-inner">
          <div className="home-hero-copy">
            <p className="home-hero-kicker">Discover · Connect · Grow</p>
            <h1>Let&apos;s build what <em>your business</em> needs.</h1>
            <p className="home-hero-lead">
              Get online on a Humenera subdomain, with no domain to buy, then add the services
              you need at clear US-dollar prices.
            </p>
            <div className="home-hero-actions">
              <Link className="button button-gold" to="/pricing">Start for ${tier1.monthlyUsd}/month <ArrowRight size={16} /></Link>
              <Link className="home-hero-link" to="/shop">Browse the shop</Link>
            </div>
            <ul className="home-hero-checks">
              <li><Check size={16} aria-hidden="true" />Choose a starting package</li>
              <li><Check size={16} aria-hidden="true" />Add what you need</li>
              <li><Check size={16} aria-hidden="true" />See your price before you commit</li>
            </ul>
          </div>
          <picture className="home-hero-art">
            <source media="(max-width: 700px)" srcSet="/brand/hero-network-400.webp" />
            <img src="/brand/hero-network.webp" alt="" width="680" height="724" fetchPriority="high" decoding="async" />
          </picture>
        </div>
      </section>

      <section className="home-steps" aria-labelledby="steps-heading">
        <div className="container">
          <h2 id="steps-heading" className="hm-section-title">Your business online, without the domain hassle.</h2>
          <div className="home-steps-grid">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <article key={title}>
                <span className="home-step-number">{index + 1}</span>
                <Icon size={26} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-showcase" aria-labelledby="showcase-heading">
        <div className="container home-showcase-inner">
          <div>
            <p className="hm-kicker">See it in action</p>
            <h2 id="showcase-heading" className="hm-section-title">From a blank page to a working site.</h2>
            <p className="home-showcase-copy">
              We design the site, put it live on your Humenera address and keep it running. Watch how
              a business goes from an idea to pages its customers can visit and buy from.
            </p>
            <ul>
              <li><Check size={17} aria-hidden="true" /> Designed for phones first</li>
              <li><Check size={17} aria-hidden="true" /> Shop, booking and contact forms</li>
              <li><Check size={17} aria-hidden="true" /> Updates handled for you each month</li>
            </ul>
          </div>
          <ShowcaseVideo
            src="/media/humenera-showcase.mp4"
            poster="/designs/monk-anna-shop.webp"
            label="Example online shop designed by Humenera"
          />
        </div>
      </section>

      <section className="home-tier" aria-labelledby="tier-heading">
        <div className="container home-tier-inner">
          <div>
            <p className="hm-kicker">Tier 1 Starter</p>
            <h2 id="tier-heading" className="hm-section-title">Online this week for ${tier1.monthlyUsd} a month.</h2>
            <p className="home-domain">yourbusiness<span>.humenera.com</span></p>
            <ul>{tier1.includes.map(item => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}</ul>
          </div>
          <div className="home-tier-cards">
            <article className="hm-card">
              <h3>Standard</h3>
              <p className="home-price">${tier1.setupUsd} <small>setup</small></p>
              <p>then ${tier1.monthlyUsd}/month</p>
              <AddToCartButton id="tier1-starter" label="Choose Standard" />
            </article>
            <article className="hm-card is-featured">
              <span className="home-flag">Setup free</span>
              <h3>12-month plan</h3>
              <p className="home-price">$0 <small>setup</small></p>
              <p>${tier1.monthlyUsd}/month for {tier1.commitmentMonths} months</p>
              <AddToCartButton id="tier1-starter-12" label="Choose 12-month" />
            </article>
          </div>
        </div>
      </section>

      <section className="home-packages" aria-labelledby="packages-heading">
        <div className="container">
          <div className="home-section-head">
            <h2 id="packages-heading" className="hm-section-title">Ready for a full website?</h2>
            <Link to="/pricing">Compare packages <ArrowRight size={16} /></Link>
          </div>
          <div className="home-package-grid">
            {packageProducts.map(pkg => (
              <article className="hm-card home-package" key={pkg.id}>
                <h3>{pkg.name}</h3>
                <p>{pkg.description}.</p>
                <p className="home-price">{priceLabel(pkg)}</p>
                <ul>{pkg.includes.slice(0, 4).map(item => <li key={item}><Check size={15} aria-hidden="true" />{item.charAt(0).toUpperCase() + item.slice(1)}</li>)}</ul>
                <AddToCartButton id={pkg.id} label={pkg.purchasable ? 'Add to cart' : 'Request a quote'} />
              </article>
            ))}
            <article className="hm-card home-package home-package-custom">
              <ShoppingBag size={26} aria-hidden="true" />
              <h3>Build your own</h3>
              <p>Nearly 200 services, from a $10 text edit to full online-shop setup.</p>
              <Link className="hm-add-button" to="/shop">Open the shop <ArrowRight size={16} /></Link>
            </article>
          </div>
        </div>
      </section>

      <section className="home-explore" aria-labelledby="explore-heading">
        <div className="container">
          <h2 id="explore-heading" className="hm-section-title">Discover what Humenera offers</h2>
          <div className="home-explore-grid">
            {explore.map(({ icon: Icon, title, text, to }) => (
              <Link className="home-explore-card" to={to} key={title}>
                <Icon size={24} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
                <span>Explore <ArrowRight size={14} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-cta">
        <div className="container home-cta-inner">
          <h2>Your business. Your budget. <em>Your choice.</em></h2>
          <p>Prices in US dollars, secure card payments through PayFast, and free quotes for bigger projects.</p>
          <div>
            <Link className="button button-gold" to="/quote">Request a free quote <ArrowRight size={16} /></Link>
            <Link className="home-hero-link" to="/contact">Talk to us</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
