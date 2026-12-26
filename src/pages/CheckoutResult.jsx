import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { takePendingOrder, useCart } from '../lib/cart'
import { contactEmail } from '../lib/site'
import './CheckoutResult.css'

const REF_RE = /^HUM-\d{6}-[A-Z0-9]{5}$/

/**
 * PayFast sends the customer back here. The payment itself is confirmed
 * separately (server-to-server) by /api/payfast-notify, so the success page
 * polls the order status for a short while instead of trusting the redirect.
 */
export default function CheckoutResult({ outcome }) {
  const [searchParams] = useSearchParams()
  const reference = String(searchParams.get('ref') || '').toUpperCase()
  const validRef = REF_RE.test(reference)
  const { loaded, removePurchased } = useCart()
  const [status, setStatus] = useState(outcome === 'success' ? 'checking' : 'cancelled')
  const clearedRef = useRef(false)

  // Only once PayFast has confirmed the payment, take out exactly what this
  // order paid for. Pending, failed or cancelled payments leave the cart alone,
  // and items added since (in another tab, say) stay put.
  useEffect(() => {
    if (!['paid', 'in_progress', 'fulfilled'].includes(status) || !validRef || !loaded || clearedRef.current) return
    clearedRef.current = true
    const items = takePendingOrder(reference)
    if (items) removePurchased(items)
  }, [status, validRef, loaded, reference, removePurchased])

  useEffect(() => {
    if (outcome !== 'success' || !validRef) return undefined
    let attempts = 0
    let timer
    let stopped = false
    async function poll() {
      attempts += 1
      try {
        const response = await fetch(`/api/order-status?ref=${encodeURIComponent(reference)}`)
        const data = await response.json()
        if (!stopped && data?.status) {
          if (data.status !== 'pending') {
            setStatus(data.status)
            return
          }
        }
      } catch { /* keep trying */ }
      if (!stopped) {
        if (attempts < 12) timer = setTimeout(poll, 2500)
        else setStatus('processing')
      }
    }
    poll()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [outcome, reference, validRef])

  if (outcome === 'cancelled') {
    return (
      <main className="checkout-result">
        <section className="container checkout-result-card hm-card">
          <XCircle size={46} className="is-cancelled" aria-hidden="true" />
          <h1>Payment cancelled</h1>
          <p>No money was taken. Your cart is still saved, so you can try again whenever you&apos;re ready.</p>
          {validRef && <p className="checkout-ref">Reference {reference}</p>}
          <div>
            <Link className="button button-primary" to="/cart">Back to cart <ArrowRight size={16} /></Link>
            <Link className="hm-button-ghost" to="/quote">Request a quote instead</Link>
          </div>
        </section>
      </main>
    )
  }

  const paid = ['paid', 'in_progress', 'fulfilled'].includes(status)
  const failed = ['failed', 'cancelled'].includes(status)

  return (
    <main className="checkout-result">
      <section className="container checkout-result-card hm-card" aria-live="polite">
        {paid && <CheckCircle2 size={46} className="is-paid" aria-hidden="true" />}
        {failed && <XCircle size={46} className="is-cancelled" aria-hidden="true" />}
        {!paid && !failed && <Clock size={46} className="is-waiting" aria-hidden="true" />}

        <h1>
          {paid && 'Payment received. Thank you!'}
          {failed && 'The payment did not go through'}
          {!paid && !failed && 'Thank you. We are confirming your payment'}
        </h1>

        {validRef && <p className="checkout-ref">Order reference <strong>{reference}</strong></p>}

        {paid && <p>PayFast emails your receipt and we email your order confirmation. We&apos;ll contact you within two business days to gather what we need and schedule the work.</p>}
        {failed && <p>Nothing was charged. You can try again from your cart, or contact us at {contactEmail}.</p>}
        {status === 'checking' && <p>This usually takes a few seconds…</p>}
        {(status === 'processing' || status === 'review') && (
          <p>PayFast is still confirming the payment. You&apos;ll get a PayFast receipt by email once it clears, and we&apos;ll be in touch. Keep your reference for any questions.</p>
        )}

        <div>
          <Link className="button button-primary" to="/">Back to Humenera <ArrowRight size={16} /></Link>
          {failed ? <Link className="hm-button-ghost" to="/cart">Return to cart</Link> : <Link className="hm-button-ghost" to="/shop">Keep browsing</Link>}
        </div>
      </section>
    </main>
  )
}
