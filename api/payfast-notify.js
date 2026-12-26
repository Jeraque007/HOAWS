import { orderEmails, sendPair } from './_lib/email.js'
import { confirmWithPayfast, parseItnBody, payfastConfig, verifyItnSignature } from './_lib/payfast.js'
import { adminClient, readRawBody } from './_lib/server.js'

/**
 * POST /api/payfast-notify  (PayFast Instant Transaction Notification)
 *
 * PayFast calls this server-to-server after every payment, including each
 * monthly subscription debit. A payment is only accepted when:
 *   1. the signature matches (using the passphrase),
 *   2. PayFast's validate endpoint confirms it sent the notification,
 *   3. the merchant id and the amount match the stored order.
 * Always answers 200 quickly; PayFast retries otherwise.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405
    return res.end()
  }

  const done = (status = 200) => {
    res.statusCode = status
    res.end()
  }

  const config = payfastConfig()
  const db = adminClient()
  if (!db || !config.passphrase) {
    console.error('payfast-notify: payments are not configured')
    return done(500)
  }

  const raw = await readRawBody(req)
  const { paramString, data, signature } = parseItnBody(raw)

  if (!verifyItnSignature(paramString, signature, config.passphrase)) {
    console.warn('payfast-notify: bad signature', data.m_payment_id)
    return done(400)
  }
  if (data.merchant_id !== config.merchantId) {
    console.warn('payfast-notify: merchant mismatch', data.merchant_id)
    return done(400)
  }

  let confirmed = false
  try {
    confirmed = await confirmWithPayfast(paramString, config.validateUrl)
  } catch (error) {
    console.error('payfast-notify: validate call failed', error)
    return done(500) // let PayFast retry
  }
  if (!confirmed) {
    console.warn('payfast-notify: PayFast did not confirm', data.m_payment_id)
    return done(400)
  }

  const { data: order, error } = await db
    .from('orders')
    .select('id, reference, status, initial_zar, recurring_zar, payfast_payment_id')
    .eq('id', data.m_payment_id)
    .maybeSingle()

  if (error) {
    // A database hiccup: answer with an error so PayFast retries later.
    console.error('payfast-notify: order lookup failed', data.m_payment_id, error)
    return done(500)
  }
  if (!order) {
    console.error('payfast-notify: order not found', data.m_payment_id)
    return done(200) // nothing PayFast can fix by retrying
  }

  const paymentStatus = String(data.payment_status || '').toUpperCase()
  const pfPaymentId = data.pf_payment_id ? String(data.pf_payment_id) : null

  // Decide from the payments already recorded, not from the order's status:
  // PayFast resends a notification whenever it misses our 200 reply, and a
  // resent first payment must not be mistaken for a monthly debit.
  const { data: previous, error: previousError } = await db
    .from('order_payments')
    .select('pf_payment_id, payment_status, amount_matches')
    .eq('order_id', order.id)
  if (previousError) {
    console.error('payfast-notify: payment history lookup failed', order.reference, previousError)
    return done(500)
  }
  // A resend of a notification we already recorded: don't log it twice, but
  // still apply the order update below in case that part failed last time.
  const duplicate = Boolean(pfPaymentId) && previous.some(
    p => p.pf_payment_id === pfPaymentId && String(p.payment_status || '').toUpperCase() === paymentStatus,
  )
  // The order also records which PayFast payment marked it paid, which covers a
  // first payment whose logged row was flagged before a correct resend arrived.
  const paidByAnother = Boolean(order.payfast_payment_id) && order.payfast_payment_id !== pfPaymentId
  const isFirstPayment = !paidByAnother && !previous.some(
    p => String(p.payment_status || '').toUpperCase() === 'COMPLETE' && p.amount_matches && p.pf_payment_id !== pfPaymentId,
  )

  const gross = Number(data.amount_gross)
  const expected = Number(isFirstPayment ? order.initial_zar : order.recurring_zar)
  const amountOk = Number.isFinite(gross) && expected > 0 && Math.abs(gross - expected) <= 0.01

  const { error: insertError } = duplicate ? { error: null } : await db.from('order_payments').insert({
    order_id: order.id,
    pf_payment_id: pfPaymentId,
    payment_status: paymentStatus || null,
    amount_gross: Number.isFinite(gross) ? gross : null,
    amount_fee: Number(data.amount_fee) || null,
    amount_net: Number(data.amount_net) || null,
    amount_matches: amountOk,
    payload: data,
  })
  if (insertError) {
    console.error('payfast-notify: could not record payment', order.reference, insertError)
    return done(500)
  }

  if (!amountOk) {
    console.warn(`payfast-notify: amount mismatch on ${order.reference}: got ${gross}, expected ${expected}`)
    const { error: reviewError } = await db.from('orders').update({ status: 'review', payment_status: paymentStatus }).eq('id', order.id)
    if (reviewError) {
      console.error('payfast-notify: could not flag order for review', order.reference, reviewError)
      return done(500)
    }
    return done(200)
  }

  const update = { payment_status: paymentStatus }
  if (paymentStatus === 'COMPLETE') {
    if (isFirstPayment && order.status !== 'paid') {
      update.status = 'paid'
      update.paid_at = new Date().toISOString()
    }
    // Keep the payment that paid the order; monthly debits are in order_payments.
    if (isFirstPayment) update.payfast_payment_id = pfPaymentId
    if (data.token) update.payfast_token = data.token
  } else if (paymentStatus === 'CANCELLED') {
    // For subscriptions this is PayFast telling us the debit order was cancelled.
    update.status = isFirstPayment ? 'cancelled' : 'subscription_cancelled'
  } else if (paymentStatus === 'FAILED' && isFirstPayment) {
    update.status = 'failed'
  }

  const { error: updateError } = await db.from('orders').update(update).eq('id', order.id)
  if (updateError) {
    console.error('payfast-notify: update failed', updateError)
    return done(500)
  }

  // Confirm the order by email the first time it is paid. A resend finds
  // payfast_payment_id already set, so nobody is emailed twice.
  if (update.status === 'paid' && !order.payfast_payment_id) {
    try {
      const { data: paid, error: paidError } = await db.from('orders').select('*').eq('id', order.id).single()
      if (paidError) throw paidError
      await sendPair(order.reference, orderEmails(paid, { test: !config.live }))
    } catch (mailError) {
      console.error('payfast-notify: paid but not emailed', order.reference, mailError)
    }
  }
  return done(200)
}
