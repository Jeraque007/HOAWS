import { createHash } from 'node:crypto'

/**
 * PayFast helpers (https://developers.payfast.co.za/docs).
 *
 * Configuration comes from environment variables only - never from the browser:
 *   PAYFAST_MERCHANT_ID, PAYFAST_MERCHANT_KEY, PAYFAST_PASSPHRASE
 *   PAYFAST_MODE = "sandbox" (default) | "live"
 */
export function payfastConfig() {
  const live = String(process.env.PAYFAST_MODE || 'sandbox').toLowerCase() === 'live'
  const host = live ? 'https://www.payfast.co.za' : 'https://sandbox.payfast.co.za'
  return {
    live,
    merchantId: process.env.PAYFAST_MERCHANT_ID || '',
    merchantKey: process.env.PAYFAST_MERCHANT_KEY || '',
    passphrase: process.env.PAYFAST_PASSPHRASE || '',
    processUrl: `${host}/eng/process`,
    validateUrl: `${host}/eng/query/validate`,
  }
}

export function payfastConfigured() {
  const config = payfastConfig()
  return Boolean(config.merchantId && config.merchantKey && config.passphrase)
}

/**
 * PayFast verifies signatures with PHP's urlencode(), which also escapes
 * ! ' ( ) * ~ (encodeURIComponent leaves those alone) and writes spaces as "+".
 */
export function phpUrlencode(value) {
  return encodeURIComponent(String(value))
    .replace(/[!'()*~]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, '+')
}

function md5(text) {
  return createHash('md5').update(text).digest('hex')
}

/**
 * Signature for the checkout form. `fields` must already be in PayFast's
 * documented attribute order; empty values are left out, as PayFast does.
 */
export function signCheckoutFields(fields, passphrase) {
  const pairs = Object.entries(fields)
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
    .map(([key, value]) => `${key}=${phpUrlencode(String(value).trim())}`)
  if (passphrase) pairs.push(`passphrase=${phpUrlencode(passphrase.trim())}`)
  return md5(pairs.join('&'))
}

/** Keeps item names to characters every bank statement and signature check handles. */
export function safeText(value, max) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[^\w\s.,:/&+@#-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

/**
 * Splits a raw ITN body ("a=1&b=2&signature=...") into the parameter string
 * PayFast signed (everything before the signature, exactly as posted) and the
 * decoded values.
 */
export function parseItnBody(rawBody) {
  const parts = String(rawBody || '').split('&').filter(Boolean)
  const kept = []
  const data = {}
  let signature = ''
  for (const part of parts) {
    const eq = part.indexOf('=')
    const key = decodeURIComponent(eq === -1 ? part : part.slice(0, eq))
    const rawValue = eq === -1 ? '' : part.slice(eq + 1)
    const value = decodeURIComponent(rawValue.replace(/\+/g, ' '))
    if (key === 'signature') {
      signature = value
      continue
    }
    data[key] = value
    kept.push(`${key}=${rawValue}`)
  }
  return { paramString: kept.join('&'), data, signature }
}

export function verifyItnSignature(paramString, signature, passphrase) {
  const toSign = passphrase ? `${paramString}&passphrase=${phpUrlencode(passphrase.trim())}` : paramString
  return Boolean(signature) && md5(toSign) === String(signature).toLowerCase()
}

/** Asks PayFast to confirm that it really sent this notification. */
export async function confirmWithPayfast(paramString, validateUrl) {
  const response = await fetch(validateUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: paramString,
  })
  const text = (await response.text()).trim()
  return text === 'VALID'
}

/** YYYY-MM-DD one month after today in South African time (day capped at 28). */
export function nextBillingDate(now = new Date()) {
  const sa = new Date(now.getTime() + 2 * 60 * 60 * 1000)
  let year = sa.getUTCFullYear()
  let month = sa.getUTCMonth() + 1
  if (month > 11) {
    month = 0
    year += 1
  }
  const day = Math.min(sa.getUTCDate(), 28)
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}
