import { Link } from 'react-router-dom'
import { ArrowRight, Check, Globe2 } from 'lucide-react'
import AddToCartButton from '../components/AddToCartButton'
import { getProduct, packageProducts, priceLabel, tier1 } from '../lib/pricing'
import './Pricing.css'

const featuredAddOns = [
  'branding-business-logo',
  'website-expansion-additional-website-page',
  'email-business-email-setup',
  'advertising-content-social-media-post',
  'social-media-4-social-posts',
  'seo-google-business-profile-optimisation',
]

const featuredMonthly = [
  'monthly-website-hosting',
  'monthly-website-maintenance',
  'monthly-content-updates',
  'monthly-social-media-management',
  'monthly-seo-management',
  'monthly-email-hosting-management',
]

const supportLevels = [
  ['DIY', 'You do the work, with our templates, guides and coaching by the hour.'],
  ['Assisted', 'We set things up and work alongside you while you learn.'],
  ['Managed', 'Humenera runs it for you on a monthly plan.'],
]

const faqs = [
  ['Why are prices in US dollars?', 'Humenera prices every service in US dollars, so customers in any country see the same clear price.'],
  ['How will I be charged?', 'Payments go through PayFast, which charges in South African rand. At checkout we convert your dollar total at that day\'s exchange rate and show you the rand amount before you pay. Your bank may add its own card fees.'],
  ['What does the monthly fee cover?', 'Only what the item says. For Tier 1 that is your Humenera subdomain and one email address. Design changes, maintenance and support are separate unless they are part of your plan.'],
  ['Do I need to buy a domain?', 'No. Tier 1 puts your business online at yourbusiness.humenera.com, so you can start without buying one.'],
  ['What happens when I am ready for my own domain?', 'Give us 30 days\' written notice. We quote to move your site and email to your new domain (registered in your name). Once it is live, your $5/month Tier 1 subscription stops at the end of the month you have paid for, and your Humenera subdomain redirects to the new domain for 3 months at no charge. On the 12-month plan, the $35 setup fee stays waived if you move with Humenera. See section 6 of our Terms.'],
  ['What is not included?', 'Third-party costs such as advertising spend, domain registrations, paid plugins and payment-gateway fees, unless we confirm them in writing.'],
]

function ItemRow({ id }) {
  const product = getProduct(id)
  if (!product) return null
  return (
    <li className="pricing-row">
      <div>
        <strong>{product.name}</strong>
        <span>{product.description}</span>
      </div>
      <em>{priceLabel(product)}</em>
      <AddToCartButton id={id} label={product.purchasable ? 'Add' : 'Add to quote'} />
    </li>
  )
}

export default function Pricing() {
  return (
    <main className="pricing-page">
      <section className="hm-hero">
        <div className="container">
          <p className="hm-kicker">Pricing</p>
          <h1>Clear prices in US dollars. <em>No surprises.</em></h1>
          <p className="hm-hero-lead">Start online for {`$${tier1.monthlyUsd}`} a month on a Humenera subdomain, choose a website package, or add exactly the services you need.</p>
        </div>
      </section>

      <section className="container pricing-tier" aria-labelledby="tier-heading">
        <div className="pricing-tier-copy">
          <p className="hm-kicker"><Globe2 size={15} aria-hidden="true" /> Tier 1 Starter</p>
          <h2 id="tier-heading" className="hm-section-title">Get online without buying a domain.</h2>
          <p className="pricing-domain">yourbusiness<span>.humenera.com</span></p>
          <ul>{tier1.includes.map(item => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}</ul>
          <p className="pricing-fine">{tier1.allowance} {tier1.excludes}</p>
        </div>
        <div className="pricing-tier-options">
          <article className="hm-card pricing-tier-card">
            <h3>Standard</h3>
            <p className="pricing-big">${tier1.setupUsd}<small> setup</small></p>
            <p>then ${tier1.monthlyUsd}/month, cancel anytime</p>
            <AddToCartButton id="tier1-starter" label="Choose Standard" />
          </article>
          <article className="hm-card pricing-tier-card is-featured">
            <span className="pricing-flag">Setup free</span>
            <h3>12-month plan</h3>
            <p className="pricing-big">$0<small> setup</small></p>
            <p>${tier1.monthlyUsd}/month for {tier1.commitmentMonths} months</p>
            <AddToCartButton id="tier1-starter-12" label="Choose 12-month" />
          </article>
        </div>
      </section>

      <section className="pricing-packages" aria-labelledby="packages-heading">
        <div className="container">
          <h2 id="packages-heading" className="hm-section-title">Website packages</h2>
          <p className="hm-muted pricing-sub">Once-off prices. Hosting is separate: add Tier 1 or a hosting plan below.</p>
          <div className="pricing-package-grid">
            {packageProducts.map((pkg, index) => (
              <article className={`hm-card pricing-package${index === 1 ? ' is-featured' : ''}`} key={pkg.id}>
                {index === 1 && <span className="pricing-flag">Most popular</span>}
                <h3>{pkg.name}</h3>
                <p className="pricing-package-summary">{pkg.description}.</p>
                <p className="pricing-big">{priceLabel(pkg)}</p>
                <ul>{pkg.includes.map(item => <li key={item}><Check size={15} aria-hidden="true" />{item.charAt(0).toUpperCase() + item.slice(1)}</li>)}</ul>
                <p className="pricing-fine">{pkg.note}</p>
                <AddToCartButton id={pkg.id} label={pkg.purchasable ? 'Add to cart' : 'Request a quote'} />
              </article>
            ))}
            <article className="hm-card pricing-package pricing-custom">
              <h3>Build my own</h3>
              <p className="pricing-package-summary">Pick individual services from nearly 200 options.</p>
              <p className="pricing-big">Your choice</p>
              <ul>
                <li><Check size={15} aria-hidden="true" />Fixed prices you can pay online</li>
                <li><Check size={15} aria-hidden="true" />Once-off and monthly totals shown upfront</li>
                <li><Check size={15} aria-hidden="true" />Larger jobs quoted before any payment</li>
              </ul>
              <Link className="hm-add-button" to="/shop">Browse the shop <ArrowRight size={16} /></Link>
            </article>
          </div>
        </div>
      </section>

      <section className="container pricing-lists">
        <div>
          <h2 className="hm-section-title">Popular add-ons</h2>
          <ul className="pricing-rows">{featuredAddOns.map(id => <ItemRow key={id} id={id} />)}</ul>
        </div>
        <div>
          <h2 className="hm-section-title">Monthly services</h2>
          <ul className="pricing-rows">{featuredMonthly.map(id => <ItemRow key={id} id={id} />)}</ul>
        </div>
        <p className="pricing-all"><Link to="/shop">See all services in the shop <ArrowRight size={16} /></Link></p>
      </section>

      <section className="pricing-support">
        <div className="container">
          <h2 className="hm-section-title">Choose how you work with us</h2>
          <div className="pricing-support-grid">
            {supportLevels.map(([name, text]) => (
              <article className="hm-card" key={name}><h3>{name}</h3><p>{text}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="container pricing-faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="hm-section-title">Questions about pricing</h2>
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <div className="pricing-cta">
          <p>Need something not listed, or a bigger project?</p>
          <Link className="button button-primary" to="/quote">Request a quote <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  )
}
