import { createClient } from '@supabase/supabase-js'

/**
 * Supabase client with the service-role key. Server-side only: it bypasses
 * row-level security so the checkout and PayFast functions can create orders
 * and mark them paid. Never expose SUPABASE_SERVICE_ROLE_KEY to the browser
 * (it must NOT start with VITE_).
 */
export function adminClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

/** Reads the request body as text without relying on a framework body parser. */
export async function readRawBody(req) {
  if (typeof req.body === 'string') return req.body
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8')
  const chunks = []
  for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  return Buffer.concat(chunks).toString('utf8')
}

export async function readJsonBody(req, limit = 50_000) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body
  const raw = await readRawBody(req)
  if (raw.length > limit) throw new Error('Request too large')
  return raw ? JSON.parse(raw) : {}
}

/**
 * The site's public origin, used for PayFast return/cancel/notify URLs.
 * SITE_URL wins when set (production); otherwise the request's own host, so
 * preview deployments send customers back to the preview they started on.
 */
export function siteOrigin(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '')
  const host = req.headers['x-forwarded-host'] || req.headers.host
  const proto = req.headers['x-forwarded-proto'] || (String(host).startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

export const ORDER_REF_RE = /^HUM-\d{6}-[A-Z0-9]{5}$/
