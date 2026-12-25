import { useState } from 'react'
import { ArrowUpRight, CheckCircle2, Mail, MessageCircle, Phone } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { contactEmail, contactPhone, contactPhoneTel, whatsapp } from '../lib/site'
import { submitQuoteRequest } from '../lib/supabase'
import './Contact.css'

const topics = [
  'General enquiry',
  'Tier 1 Starter / subdomain',
  'Package enquiry',
  'Services',
  'Digital solutions',
  'Business network',
  'SOP library resources',
  'An existing order',
]

export default function Contact() {
  const [searchParams] = useSearchParams()
  const packageName = searchParams.get('package')
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: packageName ? 'Package enquiry' : 'General enquiry',
    message: '',
    website: '',
  })
  const [state, setState] = useState({ status: 'idle', error: '', reference: '' })
  const update = field => event => setForm(current => ({ ...current, [field]: event.target.value }))

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setState({ status: 'idle', error: 'Please fill in your name, email and message.', reference: '' })
      return
    }
    setState({ status: 'submitting', error: '', reference: '' })
    const { data, error } = await submitQuoteRequest({ kind: 'enquiry', ...form })
    if (error || !data) {
      setState({ status: 'idle', error: error?.message || 'Something went wrong. Please email or WhatsApp us instead.', reference: '' })
      return
    }
    setState({ status: 'sent', error: '', reference: data.reference, confirmationSent: data.confirmationSent })
  }

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="container">
          <p className="contact-kicker">Contact Humenera</p>
          <h1>What can we help<br /><span>you with?</span></h1>
          <p>Ask a question, check on an order or talk to us about getting your business online. For a priced proposal, use the <Link to="/quote">quote request form</Link>.</p>
        </div>
      </section>
      <section className="section contact-main">
        <div className="container contact-layout">
          <div className="contact-options">
            <p className="contact-kicker">Ways to connect</p>
            <h2>Choose what works for you.</h2>
            <a className="contact-option" href={`mailto:${contactEmail}`}>
              <span><Mail size={19} /></span><span><strong>Email us</strong><small>{contactEmail}</small></span><ArrowUpRight size={16} />
            </a>
            <a className="contact-option" href={contactPhoneTel}>
              <span><Phone size={19} /></span><span><strong>Call us</strong><small>{contactPhone}</small></span><ArrowUpRight size={16} />
            </a>
            <a className="contact-option" href={whatsapp} target="_blank" rel="noreferrer">
              <span><MessageCircle size={19} /></span><span><strong>WhatsApp</strong><small>Chat with Humenera</small></span><ArrowUpRight size={16} />
            </a>
            <p className="contact-hours">Based in Fourways, Sandton, South Africa, serving businesses everywhere. We reply within two business days.</p>
          </div>

          <div className="contact-form-panel">
            {state.status === 'sent' ? (
              <div className="contact-sent" role="status">
                <CheckCircle2 size={40} aria-hidden="true" />
                <h2>Message received</h2>
                <p>Your reference is <strong>{state.reference}</strong>. We&apos;ll reply to {form.email} within two business days.</p>
                {state.confirmationSent && <p>We&apos;ve emailed you a copy. If you don&apos;t see it, check your spam folder.</p>}
              </div>
            ) : (
              <>
                <h2>Send us a message</h2>
                <p>We&apos;ll reply by email. Your details are handled as described in our <Link to="/privacy">Privacy Policy</Link>.</p>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="contact-form-row">
                    <label>Your name<input name="name" value={form.name} onChange={update('name')} autoComplete="name" required maxLength={120} /></label>
                    <label>Email address<input name="email" type="email" value={form.email} onChange={update('email')} autoComplete="email" required maxLength={254} /></label>
                  </div>
                  <div className="contact-form-row">
                    <label>Phone <small>(optional)</small><input name="phone" type="tel" value={form.phone} onChange={update('phone')} autoComplete="tel" maxLength={30} /></label>
                    <label>Topic
                      <select name="topic" value={form.topic} onChange={update('topic')}>
                        {topics.map(topic => <option key={topic}>{topic}</option>)}
                      </select>
                    </label>
                  </div>
                  <label>Your message<textarea name="message" rows="5" value={form.message} onChange={update('message')} required maxLength={4000} placeholder={packageName ? `I'm interested in the ${packageName}. ` : 'Tell us a little about what you need...'} /></label>
                  <label className="visually-hidden" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} /></label>
                  {state.error && <p className="hm-alert hm-alert-error" role="alert">{state.error}</p>}
                  <button className="button button-primary" type="submit" disabled={state.status === 'submitting'}>
                    {state.status === 'submitting' ? 'Sending…' : 'Send message'} <ArrowUpRight size={16} />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
