import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Lock, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { rememberPendingOrder, useCart } from '../lib/cart'
import { formatUsd, formatZar, priceLabel } from '../lib/pricing'
import './Cart.css'

function useUsdZarRate() {
  const [fx, setFx] = useState({ status: 'loading' })
  useEffect(() => {
    let cancelled = false
    fetch('/api/fx')
      .then(response => (response.ok ? response.json() : Promise.reject(new Error('unavailable'))))
      .then(data => { if (!cancelled && data?.rate) setFx({ status: 'ready', ...data }) })
      .catch(() => { if (!cancelled) setFx({ status: 'error' }) })
    return () => { cancelled = true }
  }, [])
  return fx
}

/** Posts the signed fields to PayFast the way PayFast expects: a real form submission. */
function submitToPayfast(action, fields) {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = action
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  }
  document.body.appendChild(form)
  form.submit()
}

function CartLine({ line, locked }) {
  const { setQty, remove } = useCart()
  const total = (line.onceTotalCents + line.monthlyTotalCents) / 100
  return (
    <li className="cart-line">
      <div className="cart-line-main">
        <strong>{line.name}</strong>
        <span>{priceLabel(line)}</span>
      </div>
      <div className="cart-line-controls">
        {line.maxQty > 1 ? (
          <div className="cart-qty" role="group" aria-label={`Quantity for ${line.name}`}>
            <button type="button" onClick={() => setQty(line.id, line.qty - 1)} disabled={locked || line.qty <= 1} aria-label="Decrease quantity"><Minus size={14} /></button>
            <span aria-live="polite">{line.qty} <small>{line.qty === 1 ? '' : line.qtyLabel === 'qty' ? '' : line.qtyLabel}</small></span>
            <button type="button" onClick={() => setQty(line.id, line.qty + 1)} disabled={locked || line.qty >= line.maxQty} aria-label="Increase quantity"><Plus size={14} /></button>
          </div>
        ) : <span className="cart-qty-fixed">1</span>}
        <span className="cart-line-total">
          {line.purchasable
            ? <>{line.onceTotalCents ? formatUsd(line.onceTotalCents / 100) : ''}{line.onceTotalCents && line.monthlyTotalCents ? ' + ' : ''}{line.monthlyTotalCents ? `${formatUsd(line.monthlyTotalCents / 100)}/mo` : ''}{!total ? formatUsd(0) : ''}</>
            : <>from {formatUsd(line.usd * line.qty)}</>}
        </span>
        <button type="button" className="cart-remove" onClick={() => remove(line.id)} disabled={locked} aria-label={`Remove ${line.name}`}><Trash2 size={16} /></button>
      </div>
    </li>
  )
}

export default function Cart() {
  const { priced, loaded, clear } = useCart()
  const fx = useUsdZarRate()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', business: '', notes: '' })
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [state, setState] = useState({ status: 'idle', error: '' })

  // While payment is being set up the cart is frozen, so the order shown is
  // always the order sent to PayFast.
  const busy = state.status !== 'idle'
  const update = field => event => setForm(current => ({ ...current, [field]: event.target.value }))
  const zarToday = fx.status === 'ready' ? priced.dueTodayUsd * fx.rate : null
  const zarMonthly = fx.status === 'ready' ? priced.monthlyUsd * fx.rate : null

  async function checkout(event) {
    event.preventDefault()
    if (!acceptTerms) {
      setState({ status: 'idle', error: 'Please accept the Terms of Service and Refund Policy to continue.' })
      return
    }
    setState({ status: 'submitting', error: '' })
    const submitted = priced.buy.map(line => ({ id: line.id, qty: line.qty }))
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: submitted,
          customer: form,
          notes: form.notes,
          acceptTerms,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.action) throw new Error(data.error || 'We could not start the payment. Please try again.')
      rememberPendingOrder(data.reference, submitted)
      try {
        window.sessionStorage.setItem('humenera-last-order', JSON.stringify({ reference: data.reference, summary: data.summary }))
      } catch { /* not essential */ }
      setState({ status: 'redirecting', error: '' })
      submitToPayfast(data.action, data.fields)
    } catch (error) {
      setState({ status: 'idle', error: error.message })
    }
  }

  if (loaded && !priced.lines.length) {
    return (
      <main className="cart-page">
        <section className="hm-hero"><div className="container"><p className="hm-kicker">Your cart</p><h1>Your cart is empty.</h1></div></section>
        <section className="container cart-empty">
          <ShoppingCart size={40} aria-hidden="true" />
          <p>Browse fixed-price services in the shop, or tell us what you need and we&apos;ll quote it.</p>
          <div>
            <Link className="button button-primary" to="/shop">Go to the shop <ArrowRight size={16} /></Link>
            <Link className="hm-button-ghost" to="/quote">Request a quote</Link>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="cart-page">
      <section className="hm-hero cart-hero">
        <div className="container">
          <p className="hm-kicker">Your cart</p>
          <h1>Review your order.</h1>
          <p className="hm-hero-lead">Prices are in US dollars. PayFast charges your card in rand at today&apos;s exchange rate.</p>
        </div>
      </section>

      <section className="container cart-layout">
        <div className="cart-main">
          {fx.testMode && (
            <p className="hm-alert hm-alert-info cart-test-mode" role="note">
              <strong>Test mode.</strong> Payments go to the PayFast sandbox, so no real money is taken and no order is fulfilled.
            </p>
          )}
          {priced.buy.length > 0 && (
            <div className="hm-card cart-block">
              <h2>Pay online</h2>
              <ul className="cart-lines">{priced.buy.map(line => <CartLine key={line.id} line={line} locked={busy} />)}</ul>
            </div>
          )}

          {priced.quote.length > 0 && (
            <div className="hm-card cart-block cart-block-quote">
              <h2><FileText size={19} aria-hidden="true" /> Needs a quote</h2>
              <p className="cart-block-note">These are &ldquo;from&rdquo; prices. We confirm scope and price before any work or payment.</p>
              <ul className="cart-lines">{priced.quote.map(line => <CartLine key={line.id} line={line} locked={busy} />)}</ul>
              <Link className="button button-primary" to="/quote?from=cart">Request a quote for these <ArrowRight size={16} /></Link>
            </div>
          )}

          <div className="cart-actions">
            <Link className="hm-button-ghost" to="/shop">Continue shopping</Link>
            <button type="button" className="cart-clear" onClick={clear} disabled={busy}>Empty cart</button>
          </div>
        </div>

        <aside className="hm-card cart-summary" aria-label="Order summary">
          <h2>Summary</h2>
          {priced.buy.length > 0 ? (
            <>
              <dl className="cart-totals">
                <div><dt>Once-off</dt><dd>{formatUsd(priced.onceUsd)}</dd></div>
                {priced.hasSubscription && <div><dt>Monthly</dt><dd>{formatUsd(priced.monthlyUsd)}/month</dd></div>}
                <div className="cart-total-today"><dt>Due today</dt><dd>{formatUsd(priced.dueTodayUsd)}</dd></div>
              </dl>
              <p className="cart-fx">
                {fx.status === 'ready' && <>≈ <strong>{formatZar(zarToday)}</strong> charged in ZAR today{priced.hasSubscription && <>, then ≈ {formatZar(zarMonthly)} per month</>}. Rate: $1 = R{fx.rate.toFixed(2)} ({fx.source}).</>}
                {fx.status === 'loading' && 'Getting today\'s exchange rate…'}
                {fx.status === 'error' && 'The rand amount will be shown on the PayFast payment page.'}
              </p>
              {priced.hasSubscription && (
                <p className="cart-small">
                  Due today includes your first month. PayFast then bills the monthly amount each month, fixed in rand at today&apos;s rate, until you cancel.
                  {priced.commitmentMonths > 0 && ` Tier 1 12-month plan: minimum ${priced.commitmentMonths} monthly payments.`}
                </p>
              )}

              <form className="cart-form" onSubmit={checkout} noValidate>
                <div className="cart-form-row">
                  <label className="hm-field">First name<input value={form.firstName} onChange={update('firstName')} autoComplete="given-name" required maxLength={100} /></label>
                  <label className="hm-field">Last name<input value={form.lastName} onChange={update('lastName')} autoComplete="family-name" required maxLength={100} /></label>
                </div>
                <label className="hm-field">Email<input type="email" value={form.email} onChange={update('email')} autoComplete="email" required maxLength={254} /></label>
                <label className="hm-field">Phone <small>(optional)</small><input type="tel" value={form.phone} onChange={update('phone')} autoComplete="tel" maxLength={30} /></label>
                <label className="hm-field">Business name <small>(optional)</small><input value={form.business} onChange={update('business')} autoComplete="organization" maxLength={160} /></label>
                <label className="hm-field">Notes for us <small>(optional)</small><textarea rows={3} value={form.notes} onChange={update('notes')} maxLength={2000} placeholder="Preferred subdomain name, deadlines, anything we should know" /></label>
                <label className="hm-check">
                  <input type="checkbox" checked={acceptTerms} onChange={event => setAcceptTerms(event.target.checked)} />
                  <span>I accept the <Link to="/terms" target="_blank">Terms of Service</Link> and <Link to="/refunds" target="_blank">Refund &amp; Cancellation Policy</Link>.</span>
                </label>
                {state.error && <p className="hm-alert hm-alert-error" role="alert">{state.error}</p>}
                <button className="button button-primary cart-pay" type="submit" disabled={busy}>
                  <Lock size={16} aria-hidden="true" />
                  {state.status === 'submitting' ? 'Preparing secure payment…' : state.status === 'redirecting' ? 'Opening PayFast…' : `Pay ${formatUsd(priced.dueTodayUsd)} with PayFast`}
                </button>
                <p className="cart-small">You&apos;ll be taken to PayFast to pay by card, Instant EFT or other PayFast methods. Humenera never sees your card details.</p>
              </form>
            </>
          ) : (
            <p className="cart-small">Everything in your cart needs a quote. Send the request and we&apos;ll reply with a confirmed price.</p>
          )}
          {priced.quote.length > 0 && <p className="cart-small">Quote items (from {formatUsd(priced.quoteFromUsd)}) are not charged now.</p>}
        </aside>
      </section>
    </main>
  )
}
