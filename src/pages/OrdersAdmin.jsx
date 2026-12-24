import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FileText, LogOut, RefreshCw, ShieldCheck } from 'lucide-react'
import QuoteDocument from '../components/QuoteDocument'
import {
  getAdminSession,
  getCommerceAdminData,
  signInAdmin,
  signOutAdmin,
  subscribeToAdminAuth,
  updateOrderAdmin,
  updateQuoteAdmin,
} from '../lib/supabase'
import { formatUsd, formatZar } from '../lib/pricing'
import './OrdersAdmin.css'

const ORDER_STATUSES = ['pending', 'paid', 'in_progress', 'fulfilled', 'review', 'failed', 'cancelled', 'refunded', 'subscription_cancelled']
const QUOTE_STATUSES = ['new', 'in_review', 'quoted', 'accepted', 'declined', 'closed']

const label = value => String(value || '').replace(/_/g, ' ')

function formatDate(value) {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function Items({ items }) {
  if (!Array.isArray(items) || !items.length) return <p className="oa-muted">No items</p>
  return (
    <ul className="oa-items">
      {items.map((item, index) => (
        <li key={`${item.id}-${index}`}>
          <span>{item.qty > 1 ? `${item.qty} × ` : ''}{item.name || item.id}</span>
          <span>
            {item.price || [item.once_usd ? formatUsd(item.once_usd) : '', item.monthly_usd ? `${formatUsd(item.monthly_usd)}/mo` : ''].filter(Boolean).join(' + ')}
          </span>
        </li>
      ))}
    </ul>
  )
}

function NotesEditor({ initial, onSave }) {
  const [value, setValue] = useState(initial || '')
  const [saving, setSaving] = useState(false)
  const dirty = value !== (initial || '')
  return (
    <div className="oa-notes">
      <label className="hm-field">Internal notes<textarea rows={2} value={value} onChange={event => setValue(event.target.value)} maxLength={4000} /></label>
      <button type="button" className="hm-button-ghost" disabled={!dirty || saving} onClick={async () => { setSaving(true); await onSave(value); setSaving(false) }}>
        {saving ? 'Saving…' : 'Save notes'}
      </button>
    </div>
  )
}

export default function OrdersAdmin() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [tab, setTab] = useState('quotes')
  const [filter, setFilter] = useState('open')
  const [data, setData] = useState({ orders: [], quotes: [] })
  // Whose data is on screen. A different sign-in (or signing out) clears it
  // in the same update, so one admin never sees another's customer records.
  const userRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [quoting, setQuoting] = useState(null)

  useEffect(() => {
    let active = true
    getAdminSession().then(({ data: sessionData }) => {
      if (!active) return
      applySession(sessionData?.session || null)
      setAuthLoading(false)
    }).catch(() => active && setAuthLoading(false))
    const unsubscribe = subscribeToAdminAuth(next => active && applySession(next))
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  function applySession(next) {
    const nextUser = next?.user?.id || null
    if (nextUser !== userRef.current) {
      userRef.current = nextUser
      setData({ orders: [], quotes: [] })
      setQuoting(null)
      setLoading(false)
    }
    setSession(next)
  }

  const load = useCallback(async () => {
    const requestedFor = userRef.current
    setLoading(true)
    setError('')
    const result = await getCommerceAdminData()
    if (requestedFor !== userRef.current) return // signed-in user changed meanwhile
    if (result.error) {
      setError(result.error.message || 'Could not load orders and quotes.')
      setData({ orders: [], quotes: [] })
    } else setData(result.data)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (session) load()
  }, [session, load])

  async function signIn(event) {
    event.preventDefault()
    setAuthError('')
    const { error: signInError } = await signInAdmin(credentials.email, credentials.password)
    if (signInError) setAuthError(signInError.message || 'Sign in failed.')
    setCredentials(current => ({ ...current, password: '' }))
  }

  async function changeQuote(id, changes) {
    const { data: updated, error: updateError } = await updateQuoteAdmin(id, changes)
    if (updateError) {
      setError(updateError.message)
      return false
    }
    setData(current => ({ ...current, quotes: current.quotes.map(q => (q.id === id ? updated : q)) }))
    return true
  }

  async function changeOrder(id, changes) {
    const { data: updated, error: updateError } = await updateOrderAdmin(id, changes)
    if (updateError) return setError(updateError.message)
    setData(current => ({ ...current, orders: current.orders.map(o => (o.id === id ? updated : o)) }))
  }

  const quotes = useMemo(() => data.quotes.filter(q => filter === 'all' || !['declined', 'closed', 'accepted'].includes(q.status)), [data.quotes, filter])
  const orders = useMemo(() => data.orders.filter(o => filter === 'all' || ['paid', 'in_progress', 'review', 'pending'].includes(o.status)), [data.orders, filter])
  const counts = {
    newQuotes: data.quotes.filter(q => q.status === 'new').length,
    toFulfil: data.orders.filter(o => o.status === 'paid').length,
    review: data.orders.filter(o => o.status === 'review').length,
  }

  return (
    <main className="orders-admin">
      <section className="hm-hero oa-hero">
        <div className="container">
          <p className="hm-kicker">Private workspace</p>
          <h1>Orders &amp; quotes</h1>
        </div>
      </section>

      <section className="container oa-body">
        {authLoading && <p className="oa-muted">Checking your session…</p>}

        {!authLoading && !session && (
          <form className="hm-card oa-login" onSubmit={signIn}>
            <ShieldCheck size={30} aria-hidden="true" />
            <h2>Admin sign in</h2>
            <label className="hm-field">Email<input type="email" autoComplete="username" value={credentials.email} onChange={e => setCredentials(c => ({ ...c, email: e.target.value }))} required /></label>
            <label className="hm-field">Password<input type="password" autoComplete="current-password" value={credentials.password} onChange={e => setCredentials(c => ({ ...c, password: e.target.value }))} required /></label>
            {authError && <p className="hm-alert hm-alert-error" role="alert">{authError}</p>}
            <button className="button button-primary" type="submit">Sign in</button>
          </form>
        )}

        {session && (
          <>
            <div className="oa-toolbar">
              <div className="oa-stats">
                <span><strong>{counts.newQuotes}</strong> new quote requests</span>
                <span><strong>{counts.toFulfil}</strong> paid orders to start</span>
                {counts.review > 0 && <span className="oa-warn"><strong>{counts.review}</strong> payments need review</span>}
              </div>
              <div className="oa-actions">
                <button type="button" className="hm-button-ghost" onClick={load} disabled={loading}><RefreshCw size={15} /> {loading ? 'Loading…' : 'Refresh'}</button>
                <button type="button" className="hm-button-ghost" onClick={() => signOutAdmin()}><LogOut size={15} /> Sign out</button>
              </div>
            </div>

            <div className="oa-tabs" role="tablist">
              <button role="tab" type="button" aria-selected={tab === 'quotes'} onClick={() => setTab('quotes')}>Quotes &amp; enquiries ({data.quotes.length})</button>
              <button role="tab" type="button" aria-selected={tab === 'orders'} onClick={() => setTab('orders')}>Orders ({data.orders.length})</button>
              <label className="oa-filter">
                <input type="checkbox" checked={filter === 'all'} onChange={e => setFilter(e.target.checked ? 'all' : 'open')} /> Show closed
              </label>
            </div>

            {error && <p className="hm-alert hm-alert-error" role="alert">{error}</p>}

            {tab === 'quotes' && (
              <div className="oa-list">
                {!quotes.length && <p className="oa-muted">Nothing here yet.</p>}
                {quotes.map(q => (
                  <article className="hm-card oa-card" key={q.id}>
                    <header>
                      <div>
                        <p className="oa-ref">{q.reference} · {q.kind}</p>
                        <h3>{q.name}{q.business_name ? ` - ${q.business_name}` : ''}</h3>
                        <p className="oa-muted"><a href={`mailto:${q.email}?subject=${encodeURIComponent(`Your Humenera ${q.kind === 'quote' ? 'quote' : 'enquiry'} ${q.reference}`)}`}>{q.email}</a>{q.phone ? ` · ${q.phone}` : ''} · {formatDate(q.created_at)}</p>
                      </div>
                      <select aria-label={`Status of ${q.reference}`} value={q.status} onChange={e => changeQuote(q.id, { status: e.target.value })}>
                        {QUOTE_STATUSES.map(s => <option key={s} value={s}>{label(s)}</option>)}
                      </select>
                    </header>
                    <dl className="oa-facts">
                      {q.topic && <div><dt>Topic</dt><dd>{q.topic}</dd></div>}
                      {q.support_level && <div><dt>Support</dt><dd>{q.support_level}</dd></div>}
                      {q.budget && <div><dt>Budget</dt><dd>{q.budget}</dd></div>}
                      {q.quoted_at && <div><dt>Quoted</dt><dd>{formatUsd(q.quoted_once_usd)}{Number(q.quoted_monthly_usd) ? ` + ${formatUsd(q.quoted_monthly_usd)}/mo` : ''} · valid to {q.quote_valid_until}</dd></div>}
                      {q.indicative_once_usd != null && <div><dt>Indicative</dt><dd>{formatUsd(q.indicative_once_usd)}{Number(q.indicative_monthly_usd) ? ` + ${formatUsd(q.indicative_monthly_usd)}/mo` : ''}</dd></div>}
                    </dl>
                    {q.message && <p className="oa-message">{q.message}</p>}
                    <Items items={q.items} />
                    <NotesEditor initial={q.admin_notes} onSave={notes => changeQuote(q.id, { admin_notes: notes })} />
                    {quoting === q.id ? (
                      <QuoteDocument quote={q} onSave={changes => changeQuote(q.id, changes)} onClose={() => setQuoting(null)} />
                    ) : (
                      <button type="button" className="hm-button-ghost oa-quote-button" onClick={() => setQuoting(q.id)}>
                        <FileText size={15} aria-hidden="true" /> {q.quoted_at ? 'Open quote' : 'Prepare quote'}
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}

            {tab === 'orders' && (
              <div className="oa-list">
                {!orders.length && <p className="oa-muted">No orders yet.</p>}
                {orders.map(o => (
                  <article className="hm-card oa-card" key={o.id}>
                    <header>
                      <div>
                        <p className="oa-ref">{o.reference} · PayFast {o.payment_status || 'awaiting payment'}</p>
                        <h3>{o.customer_first_name} {o.customer_last_name}{o.business_name ? ` - ${o.business_name}` : ''}</h3>
                        <p className="oa-muted"><a href={`mailto:${o.customer_email}?subject=${encodeURIComponent(`Your Humenera order ${o.reference}`)}`}>{o.customer_email}</a>{o.customer_phone ? ` · ${o.customer_phone}` : ''} · {formatDate(o.created_at)}</p>
                      </div>
                      <select aria-label={`Status of ${o.reference}`} value={o.status} onChange={e => changeOrder(o.id, { status: e.target.value })}>
                        {ORDER_STATUSES.map(s => <option key={s} value={s}>{label(s)}</option>)}
                      </select>
                    </header>
                    <dl className="oa-facts">
                      <div><dt>Paid today</dt><dd>{formatUsd(o.due_today_usd)} = {formatZar(o.initial_zar)}</dd></div>
                      {o.is_subscription && <div><dt>Monthly</dt><dd>{formatUsd(o.monthly_usd)} = {formatZar(o.recurring_zar)}</dd></div>}
                      <div><dt>Rate</dt><dd>R{Number(o.fx_rate).toFixed(4)} ({o.fx_source})</dd></div>
                      {o.commitment_months && <div><dt>Commitment</dt><dd>{o.commitment_months} months</dd></div>}
                      {o.paid_at && <div><dt>Paid</dt><dd>{formatDate(o.paid_at)}</dd></div>}
                    </dl>
                    {o.notes && <p className="oa-message">{o.notes}</p>}
                    <Items items={o.items} />
                    <NotesEditor initial={o.admin_notes} onSave={notes => changeOrder(o.id, { admin_notes: notes })} />
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
