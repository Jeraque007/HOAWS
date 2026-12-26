import { createClient } from '@supabase/supabase-js'
import { requestEmails, sendPair } from './_lib/email.js'
import { adminClient, readJsonBody, sendJson } from './_lib/server.js'

// Above this many requests an hour, assume abuse: still save and notify
// Humenera, but stop emailing the addresses typed into the form.
const HOURLY_CONFIRMATION_LIMIT = 40

/**
 * POST /api/request  (contact form and quote form)
 *
 * Saves through submit_quote_request(), which validates the input and limits
 * each address to 5 requests an hour, then emails Humenera and the sender.
 * Returns { reference, confirmationSent }. Email trouble never loses a request.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' })
  // Requiring JSON stops other websites from posting here through a plain form.
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    return sendJson(res, 415, { error: 'Invalid request.' })
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !anonKey) return sendJson(res, 503, { error: 'Online requests are not configured yet. Please email or WhatsApp us instead.' })

  let payload
  try {
    payload = await readJsonBody(req)
  } catch {
    return sendJson(res, 400, { error: 'Invalid request.' })
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return sendJson(res, 400, { error: 'Invalid request.' })

  const visitor = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: reference, error } = await visitor.rpc('submit_quote_request', { payload })
  if (error || !reference) {
    // 22023 is raised by our own checks, with a message written for visitors.
    if (error?.code === '22023') return sendJson(res, 400, { error: error.message })
    console.error('request: could not save', error)
    return sendJson(res, 500, { error: 'Something went wrong. Please email or WhatsApp us instead.' })
  }

  let confirmationSent = false
  try {
    const db = adminClient()
    if (!db) throw new Error('service key is not configured')
    const hourAgo = new Date(Date.now() - 3_600_000).toISOString()
    const [saved, recent] = await Promise.all([
      db.from('quote_requests').select('*').eq('reference', reference).maybeSingle(),
      db.from('quote_requests').select('id', { count: 'exact', head: true }).gt('created_at', hourAgo),
    ])
    if (saved.error) throw saved.error
    // No row means the hidden bot field was filled in, so nothing is emailed.
    if (saved.data) {
      const includeCustomer = !recent.error && recent.count <= HOURLY_CONFIRMATION_LIMIT
      const result = await sendPair(reference, requestEmails(saved.data), { includeCustomer })
      confirmationSent = result.customerSent
    }
  } catch (mailError) {
    console.error('request: saved but not emailed', reference, mailError)
  }
  return sendJson(res, 200, { reference, confirmationSent })
}
