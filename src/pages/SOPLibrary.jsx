import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, BookOpen, Check, Clock, Printer, Search } from 'lucide-react'
import PrintSheet, { PrintFooter, PrintHeader } from '../components/PrintSheet'
import { printBranded } from '../lib/print'
import { clientChecklist, processSteps, standardsList } from '../content/serviceStandards'
import './SOPLibrary.css'

const categories = ['All resources', 'Guides', 'Templates', 'Procedures', 'Checklists']

const resources = [
  {
    title: 'Small Business Website Launch',
    type: 'Guide',
    category: 'Guides',
    summary: 'Plan the pages, content and practical details for a new business website.',
    keywords: 'website domain content online digital launch',
    points: ['Choose a clear goal and audience for the site.', 'Prepare your services, contact details and images.', 'Check mobile layout, links and enquiry options before launch.'],
  },
  {
    title: 'Website Content Planner',
    type: 'Template',
    category: 'Templates',
    summary: 'Organise the information you need for each page of your website.',
    keywords: 'website page copy content template digital',
    points: ['Page name and purpose', 'Key message and supporting details', 'Images, calls to action and contact information'],
  },
  {
    title: 'Customer Enquiry Handling',
    type: 'Procedure',
    category: 'Procedures',
    summary: 'A straightforward process for receiving, tracking and responding to enquiries.',
    keywords: 'customer client email message support service procedure SOP',
    points: ['Record the enquiry and the date received.', 'Acknowledge it and confirm any missing information.', 'Agree on the next step, owner and follow-up date.'],
  },
  {
    title: 'Write Your First SOP',
    type: 'Guide',
    category: 'Guides',
    summary: 'A simple structure for documenting a repeatable business process.',
    keywords: 'SOP standard operating procedure operations workflow guide',
    points: ['State the purpose and when the procedure applies.', 'List the steps in the order they happen.', 'Name the responsible role and how completion is checked.'],
  },
  {
    title: 'Weekly Business Admin',
    type: 'Checklist',
    category: 'Checklists',
    summary: 'A recurring review of messages, appointments, records and follow-ups.',
    keywords: 'admin administration weekly schedule records checklist',
    points: ['Review unanswered messages and upcoming appointments.', 'Update important records and organise new documents.', 'Check open tasks and schedule the next actions.'],
  },
  {
    title: 'Social Media Post Planner',
    type: 'Template',
    category: 'Templates',
    summary: 'Map out a useful mix of posts without losing track of dates and assets.',
    keywords: 'social media marketing content calendar post planner template',
    points: ['Publication date and channel', 'Post purpose, caption and visual asset', 'Call to action and status'],
  },
  {
    title: 'New Client Onboarding',
    type: 'Procedure',
    category: 'Procedures',
    summary: 'Keep the first steps of a new client relationship clear and consistent.',
    keywords: 'client customer onboarding welcome procedure workflow',
    points: ['Confirm the agreed service, scope and contact person.', 'Collect the information needed to begin.', 'Share the next milestone and how progress will be communicated.'],
  },
  {
    title: 'Quote Request Preparation',
    type: 'Checklist',
    category: 'Checklists',
    summary: 'Gather the key details that help make a service quote more accurate.',
    keywords: 'pricing quote quotation services budget checklist',
    points: ['Describe the outcome you want and any deadlines.', 'List the services or features you have in mind.', 'Share a budget range if you have one and relevant examples.'],
  },
]

export default function SOPLibrary() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [category, setCategory] = useState('All resources')
  const [printing, setPrinting] = useState(null)

  useEffect(() => {
    const clear = () => setPrinting(null)
    window.addEventListener('afterprint', clear)
    return () => window.removeEventListener('afterprint', clear)
  }, [])

  // The print copy is on the page by the time this runs.
  useEffect(() => {
    if (printing) printBranded(printing.title)
  }, [printing])

  const visibleResources = useMemo(() => {
    const search = query.trim().toLowerCase()
    return resources.filter(resource => {
      const matchesCategory = category === 'All resources' || resource.category === category
      const matchesQuery = !search || [
        resource.title,
        resource.type,
        resource.summary,
        resource.keywords,
        ...resource.points,
      ].join(' ').toLowerCase().includes(search)
      return matchesCategory && matchesQuery
    })
  }, [category, query])

  return (
    <main className="library-page">
      <section className="library-hero">
        <div className="container library-hero-inner">
          <div className="library-hero-copy">
            <p className="library-kicker">SOP Library</p>
            <h1>How we work.<br /><span>Written down.</span></h1>
            <p>Every Humenera job follows written procedures. Here is what happens after you get in touch, how long each step takes and what we need from you, plus free guides for running your own business.</p>
          </div>
          <BookOpen className="library-hero-icon" size={100} strokeWidth={1.2} aria-hidden="true" />
        </div>
      </section>

      <section className="library-process" aria-labelledby="process-heading">
        <div className="container">
          <p className="library-kicker">Our process</p>
          <h2 id="process-heading">From first message to a live site.</h2>
          <ol className="library-steps">
            {processSteps.map((step, index) => (
              <li key={step.title}>
                <span className="library-step-number">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                <span className="library-step-time"><Clock size={14} aria-hidden="true" /> {step.time}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="library-standards" aria-labelledby="standards-heading">
        <div className="container library-standards-inner">
          <div>
            <p className="library-kicker">Service standards</p>
            <h2 id="standards-heading">What you can count on.</h2>
            <dl className="library-standards-list">
              {standardsList.map(item => (
                <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>
              ))}
            </dl>
            <p className="library-small">The full details are in our <Link to="/terms">Terms of Service</Link> and <Link to="/refunds">Refund &amp; Cancellation Policy</Link>.</p>
          </div>
          <aside className="library-need" aria-labelledby="need-heading">
            <h2 id="need-heading">What we need from you</h2>
            <ul>
              {clientChecklist.map(item => <li key={item}><Check size={17} aria-hidden="true" /> {item}</li>)}
            </ul>
            <p className="library-small">Please never send us passwords. For social media we ask for team or partner access instead.</p>
            <Link className="button button-primary" to="/quote">Request a quote <ArrowUpRight size={16} /></Link>
          </aside>
        </div>
      </section>

      <section className="section library-content" aria-labelledby="guides-heading">
        <div className="container">
          <p className="library-kicker">Free resources</p>
          <h2 id="guides-heading" className="library-guides-title">Guides for your business.</h2>
          <div className="library-toolbar">
            <label className="library-search">
              <Search size={19} aria-hidden="true" />
              <span className="visually-hidden">Search resources</span>
              <input
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Search guides, templates and procedures"
              />
            </label>
            <p className="library-count" aria-live="polite">
              {visibleResources.length} {visibleResources.length === 1 ? 'resource' : 'resources'}
            </p>
          </div>
          <div className="library-filters" aria-label="Filter by resource type">
            {categories.map(option => (
              <button
                className={category === option ? 'is-selected' : ''}
                key={option}
                type="button"
                aria-pressed={category === option}
                onClick={() => setCategory(option)}
              >
                {option}
              </button>
            ))}
          </div>
          {visibleResources.length ? (
            <div className="library-grid">
              {visibleResources.map(resource => (
                <article className="library-card" key={resource.title}>
                  <div className="library-card-top">
                    <span className="library-card-icon"><BookOpen size={18} aria-hidden="true" /></span>
                    <span className="library-type">{resource.type}</span>
                  </div>
                  <h3>{resource.title}</h3>
                  <p>{resource.summary}</p>
                  <details>
                    <summary>Open resource</summary>
                    <ul>{resource.points.map(point => <li key={point}>{point}</li>)}</ul>
                    <button type="button" className="library-print" onClick={() => setPrinting(resource)}>
                      <Printer size={15} aria-hidden="true" /> Print / save PDF
                    </button>
                  </details>
                </article>
              ))}
            </div>
          ) : (
            <div className="library-empty">
              <h3>No matching resources</h3>
              <p>Try another search or choose a different resource type.</p>
              <button type="button" onClick={() => { setQuery(''); setCategory('All resources') }}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
      <section className="library-cta">
        <div className="container library-cta-inner">
          <div>
            <p className="library-kicker">Need a hand?</p>
            <h2>Get support putting it into practice.</h2>
          </div>
          <Link className="button button-primary" to="/contact">Talk to Humenera <ArrowUpRight size={16} /></Link>
        </div>
      </section>

      {printing && (
        <PrintSheet>
          <PrintHeader label={printing.type} />
          <h1 className="library-print-title">{printing.title}</h1>
          <p>{printing.summary}</p>
          <ul className="library-print-points">
            {printing.points.map(point => <li key={point}>{point}</li>)}
          </ul>
          <h2 className="library-print-notes">Your notes</h2>
          <div className="library-print-lines" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} />)}</div>
          <PrintFooter note="Find more free guides at www.humenera.com/sop-library" />
        </PrintSheet>
      )}
    </main>
  )
}
