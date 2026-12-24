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
    .select('id, reference, status, initial_zar, recurring_zar')
    .eq('id', data.m_payment_id)
    .maybeSingle()

  if (error || !order) {
    console.error('payfast-notify: order not found', data.m_payment_id, error)
    return done(200) // nothing PayFast can fix by retrying
  }

  const gross = Number(data.amount_gross)
  const isFirstPayment = order.status === 'pending' || order.status === 'failed'
  const expected = Number(isFirstPayment ? order.initial_zar : order.recurring_zar)
  const amountOk = Number.isFinite(gross) && Math.abs(gross - expected) <= 0.01
  const paymentStatus = String(data.payment_status || '').toUpperCase()

  await db.from('order_payments').insert({
    order_id: order.id,
    pf_payment_id: data.pf_payment_id || null,
    payment_status: paymentStatus || null,
    amount_gross: Number.isFinite(gross) ? gross : null,
    amount_fee: Number(data.amount_fee) || null,
    amount_net: Number(data.amount_net) || null,
    amount_matches: amountOk,
    payload: data,
  })

  if (!amountOk) {
    console.warn(`payfast-notify: amount mismatch on ${order.reference}: got ${gross}, expected ${expected}`)
    await db.from('orders').update({ status: 'review', payment_status: paymentStatus }).eq('id', order.id)
    return done(200)
  }

  const update = { payment_status: paymentStatus }
  if (paymentStatus === 'COMPLETE') {
    if (isFirstPayment) {
      update.status = 'paid'
      update.paid_at = new Date().toISOString()
    }
    update.payfast_payment_id = data.pf_payment_id || null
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
  return done(200)
}
