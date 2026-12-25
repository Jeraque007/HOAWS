import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Mail, MessageCircle } from 'lucide-react'
import { useCart } from '../lib/cart'
import { formatUsd, priceLabel } from '../lib/pricing'
import { contactEmail, quoteWhatsapp } from '../lib/site'
import { submitQuoteRequest } from '../lib/supabase'
import './Quote.css'

const supportLevels = [
  ['DIY', 'Do it yourself, with guidance'],
  ['Assisted', 'We work on it together'],
  ['Managed', 'Humenera handles it for you'],
]

export default function Quote() {
  const [searchParams] = useSearchParams()
  const { priced, clear } = useCart()
  const fromCart = searchParams.get('from') === 'cart'
  const [includeCart, setIncludeCart] = useState(true)
  const [form, setForm] = useState({ name: '', email: '', phone: '', business_name: '', support_level: '', budget: '', message: '', website: '' })
  const [state, setState] = useState({ status: 'idle', error: '', reference: '' })

  const update = field => event => setForm(current => ({ ...current, [field]: event.target.value }))
  const cartLines = fromCart ? priced.quote : priced.lines
  const useCartLines = includeCart && cartLines.length > 0

  async function submit(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      setState({ status: 'idle', error: 'Please enter your name and email address.', reference: '' })
      return
    }
    if (!useCartLines && !form.message.trim()) {
      setState({ status: 'idle', error: 'Tell us a little about what you need.', reference: '' })
      return
    }
    setState({ status: 'submitting', error: '', reference: '' })
    const items = useCartLines
      ? cartLines.map(line => ({ id: line.id, name: line.name, qty: line.qty, price: priceLabel(line) }))
      : []
    const once = useCartLines ? cartLines.reduce((sum, line) => sum + (line.from ? line.usd * line.qty : line.onceTotalCents / 100), 0) : null
    const monthly = useCartLines ? cartLines.reduce((sum, line) => sum + line.monthlyTotalCents / 100, 0) : null
    const { data, error } = await submitQuoteRequest({
      kind: 'quote',
      topic: useCartLines ? 'Quote from cart' : 'Custom quote',
      ...form,
      items,
      indicative_once_usd: once,
      indicative_monthly_usd: monthly,
    })
    if (error || !data) {
      setState({ status: 'idle', error: error?.message || 'Something went wrong. Please try again, or email us.', reference: '' })
      return
    }
    setState({ status: 'sent', error: '', reference: data.reference, confirmationSent: data.confirmationSent })
  }

  if (state.status === 'sent') {
    return (
      <main className="quote-page">
        <section className="hm-hero"><div className="container"><p className="hm-kicker">Quote request sent</p><h1>Thank you. <em>We&apos;re on it.</em></h1></div></section>
        <section className="container quote-done">
          <CheckCircle2 size={44} aria-hidden="true" />
          <p>Your reference is <strong className="quote-ref">{state.reference}</strong></p>
          <p>We&apos;ll reply to <strong>{form.email}</strong> within two business days with a confirmed scope and price in US dollars.</p>
          {state.confirmationSent && <p>We&apos;ve emailed you a copy. If you don&apos;t see it, check your spam folder.</p>}
          <div>
            {useCartLines && <button type="button" className="hm-button-ghost" onClick={clear}>Clear my cart</button>}
            <Link className="button button-primary" to="/shop">Back to the shop <ArrowRight size={16} /></Link>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="quote-page">
      <section className="hm-hero">
        <div className="container">
          <p className="hm-kicker">Request a quote</p>
          <h1>Tell us what you need. <em>We&apos;ll price it clearly.</em></h1>
          <p className="hm-hero-lead">Quotes are free and in US dollars. Nothing is charged until you approve the scope and price.</p>
        </div>
      </section>

      <section className="container quote-layout">
        <form className="hm-card quote-form" onSubmit={submit} noValidate>
          <h2>Your details</h2>
          <div className="quote-row">
            <label className="hm-field">Name<input value={form.name} onChange={update('name')} autoComplete="name" required maxLength={120} /></label>
            <label className="hm-field">Email<input type="email" value={form.email} onChange={update('email')} autoComplete="email" required maxLength={254} /></label>
          </div>
          <div className="quote-row">
            <label className="hm-field">Phone or WhatsApp <small>(optional)</small><input type="tel" value={form.phone} onChange={update('phone')} autoComplete="tel" maxLength={30} /></label>
            <label className="hm-field">Business name <small>(optional)</small><input value={form.business_name} onChange={update('business_name')} autoComplete="organization" maxLength={160} /></label>
          </div>

          <fieldset className="quote-support">
            <legend>How much help would you like?</legend>
            {supportLevels.map(([value, hint]) => (
              <label key={value} className={form.support_level === value ? 'is-selected' : ''}>
                <input type="radio" name="support_level" value={value} checked={form.support_level === value} onChange={update('support_level')} />
                <strong>{value}</strong>
                <span>{hint}</span>
              </label>
            ))}
          </fieldset>

          <label className="hm-field">Budget in US dollars <small>(optional)</small>
            <select value={form.budget} onChange={update('budget')}>
              <option value="">Not sure yet</option>
              <option>Under $100</option>
              <option>$100 - $300</option>
              <option>$300 - $750</option>
              <option>$750 - $1,500</option>
              <option>Over $1,500</option>
            </select>
          </label>

          <label className="hm-field">What do you need?
            <textarea rows={6} value={form.message} onChange={update('message')} maxLength={4000} placeholder="Your goals, the services you have in mind, deadlines, and your preferred subdomain name if you want one." />
          </label>

          {/* Hidden from people; bots fill it in and their request is dropped. */}
          <label className="visually-hidden" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} /></label>

          {state.error && <p className="hm-alert hm-alert-error" role="alert">{state.error}</p>}
          <button className="button button-primary" type="submit" disabled={state.status === 'submitting'}>
            {state.status === 'submitting' ? 'Sending…' : 'Send quote request'} <ArrowRight size={16} />
          </button>
          <p className="quote-small">By sending this you agree that we may use your details to prepare and discuss your quote. See our <Link to="/privacy">Privacy Policy</Link>.</p>
        </form>

        <aside className="quote-aside">
          {cartLines.length > 0 && (
            <div className="hm-card quote-cart">
              <label className="hm-check">
                <input type="checkbox" checked={includeCart} onChange={event => setIncludeCart(event.target.checked)} />
                <span>Include {fromCart ? 'the quote items' : 'the items'} in my cart ({cartLines.length})</span>
              </label>
              <ul>
                {cartLines.map(line => (
                  <li key={line.id}><span>{line.qty > 1 ? `${line.qty} × ` : ''}{line.name}</span><strong>{priceLabel(line)}</strong></li>
                ))}
              </ul>
            </div>
          )}
          <div className="hm-card quote-help">
            <h2>Prefer to talk?</h2>
            <a href={quoteWhatsapp} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" /> WhatsApp us</a>
            <a href={`mailto:${contactEmail}`}><Mail size={18} aria-hidden="true" /> {contactEmail}</a>
            <p>Typical starting points: Essential website {formatUsd(150)}, Professional {formatUsd(350)}, online shop from {formatUsd(750)}.</p>
          </div>
        </aside>
      </section>
    </main>
  )
}
