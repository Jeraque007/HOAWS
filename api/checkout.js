import { priceCart } from '../src/lib/pricing.js'
import { getUsdZarRate, usdToZar } from './_lib/fx.js'
import { nextBillingDate, payfastConfig, payfastConfigured, safeText, signCheckoutFields } from './_lib/payfast.js'
import { adminClient, readJsonBody, sendJson, siteOrigin } from './_lib/server.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** PayFast only accepts South African mobile numbers in cell_number. */
function saMobile(phone) {
  const digits = String(phone || '').replace(/[^\d+]/g, '')
  if (/^0[6-8]\d{8}$/.test(digits)) return digits
  if (/^\+?27[6-8]\d{8}$/.test(digits)) return `0${digits.replace(/^\+?27/, '')}`
  return ''
}

function clean(value, max) {
  return String(value || '').trim().slice(0, max)
}

/**
 * POST /api/checkout
 * Body: { lines: [{ id, qty }], customer: { firstName, lastName, email, phone, business }, notes, acceptTerms }
 *
 * Re-prices the cart from the catalogue (the browser's totals are ignored),
 * converts the amount due today to rand at the live rate, records a pending
 * order and returns the signed PayFast form for the browser to submit.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' })

  if (!payfastConfigured()) return sendJson(res, 503, { error: 'Online payments are not configured yet. Please request a quote instead.' })
  const db = adminClient()
  if (!db) return sendJson(res, 503, { error: 'Online payments are not configured yet. Please request a quote instead.' })

  let body
  try {
    body = await readJsonBody(req)
  } catch {
    return sendJson(res, 400, { error: 'Invalid request.' })
  }

  const customer = body?.customer || {}
  const firstName = clean(customer.firstName, 100)
  const lastName = clean(customer.lastName, 100)
  const email = clean(customer.email, 254).toLowerCase()
  const phone = clean(customer.phone, 30)
  const business = clean(customer.business, 160)
  const notes = clean(body?.notes, 2000)

  if (!firstName || !lastName) return sendJson(res, 400, { error: 'Please enter your first and last name.' })
  if (!EMAIL_RE.test(email)) return sendJson(res, 400, { error: 'Please enter a valid email address.' })
  if (body?.acceptTerms !== true) return sendJson(res, 400, { error: 'Please accept the Terms of Service and Refund Policy.' })

  const cart = priceCart(body?.lines)
  if (!cart.buy.length) return sendJson(res, 400, { error: 'There is nothing in your cart that can be paid for online.' })

  let fx
  try {
    fx = await getUsdZarRate()
  } catch (error) {
    console.error('checkout fx:', error)
    return sendJson(res, 503, { error: 'We could not get today\'s exchange rate. Please try again in a few minutes.' })
  }

  const initialZar = usdToZar(cart.dueTodayUsd, fx.rate)
  const recurringZar = cart.hasSubscription ? usdToZar(cart.monthlyUsd, fx.rate) : 0
  if (initialZar < 5) return sendJson(res, 400, { error: 'The amount due is below the minimum card payment.' })

  const orderItems = cart.buy.map(line => ({
    id: line.id,
    name: line.name,
    qty: line.qty,
    unit: line.unit,
    once_usd: line.onceTotalCents / 100,
    monthly_usd: line.monthlyTotalCents / 100,
  }))

  const { data: order, error: insertError } = await db
    .from('orders')
    .insert({
      customer_first_name: firstName,
      customer_last_name: lastName,
      customer_email: email,
      customer_phone: phone || null,
      business_name: business || null,
      notes: notes || null,
      items: orderItems,
      once_usd: cart.onceUsd,
      monthly_usd: cart.monthlyUsd,
      due_today_usd: cart.dueTodayUsd,
      commitment_months: cart.commitmentMonths || null,
      fx_rate: fx.rate,
      fx_source: fx.source,
      fx_as_of: fx.asOf,
      initial_zar: initialZar,
      recurring_zar: recurringZar || null,
      is_subscription: cart.hasSubscription,
    })
    .select('id, reference')
    .single()

  if (insertError || !order) {
    console.error('checkout insert:', insertError)
    return sendJson(res, 500, { error: 'We could not start your order. Please try again or request a quote.' })
  }

  const config = payfastConfig()
  const origin = siteOrigin(req)
  const ref = encodeURIComponent(order.reference)
  const description = safeText(orderItems.map(i => (i.qty > 1 ? `${i.qty} x ${i.name}` : i.name)).join(', '), 255)

  // Attribute order matters: PayFast signs the fields in this exact order.
  const fields = {
    merchant_id: config.merchantId,
    merchant_key: config.merchantKey,
    return_url: `${origin}/checkout/success?ref=${ref}`,
    cancel_url: `${origin}/checkout/cancelled?ref=${ref}`,
    notify_url: `${origin}/api/payfast-notify`,
    name_first: safeText(firstName, 100),
    name_last: safeText(lastName, 100),
    email_address: email,
    cell_number: saMobile(phone),
    m_payment_id: order.id,
    amount: initialZar.toFixed(2),
    item_name: safeText(`Humenera order ${order.reference}`, 100),
    item_description: description,
    custom_str1: order.reference,
    custom_str2: `USD ${cart.dueTodayUsd.toFixed(2)} at ${fx.rate}`,
  }

  if (cart.hasSubscription) {
    Object.assign(fields, {
      subscription_type: '1',
      billing_date: nextBillingDate(),
      recurring_amount: recurringZar.toFixed(2),
      frequency: '3', // monthly
      cycles: '0', // until cancelled
    })
  }

  // Drop empty optional fields so the posted form matches what was signed.
  for (const key of Object.keys(fields)) {
    if (fields[key] === '' || fields[key] === undefined) delete fields[key]
  }
  fields.signature = signCheckoutFields(fields, config.passphrase)

  return sendJson(res, 200, {
    action: config.processUrl,
    fields,
    reference: order.reference,
    sandbox: !config.live,
    summary: {
      dueTodayUsd: cart.dueTodayUsd,
      monthlyUsd: cart.monthlyUsd,
      initialZar,
      recurringZar,
      rate: fx.rate,
      rateSource: fx.source,
    },
  })
}
