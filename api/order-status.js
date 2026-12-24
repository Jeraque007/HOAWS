import { adminClient, ORDER_REF_RE, sendJson } from './_lib/server.js'

/**
 * GET /api/order-status?ref=HUM-261222-ABCDE -> { reference, status }
 * Used by the "thank you" page while PayFast's notification arrives. Returns
 * nothing but the status, so a guessed reference reveals no customer details.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' })
  const ref = String(req.query?.ref || new URL(req.url, 'http://x').searchParams.get('ref') || '').toUpperCase()
  if (!ORDER_REF_RE.test(ref)) return sendJson(res, 400, { error: 'Invalid reference.' })

  const db = adminClient()
  if (!db) return sendJson(res, 503, { error: 'Not configured.' })

  const { data, error } = await db.from('orders').select('reference, status').eq('reference', ref).maybeSingle()
  if (error) return sendJson(res, 500, { error: 'Lookup failed.' })
  if (!data) return sendJson(res, 404, { error: 'Order not found.' })
  return sendJson(res, 200, data)
}
