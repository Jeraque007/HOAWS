import { getUsdZarRate } from './_lib/fx.js'
import { payfastConfig, payfastConfigured } from './_lib/payfast.js'
import { sendJson } from './_lib/server.js'

/**
 * GET /api/fx -> { rate, source, asOf, testMode }: today's USD -> ZAR rate for
 * the cart preview. testMode is true while PayFast runs on its sandbox, so the
 * cart can warn that no real money is taken.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' })
  try {
    const { rate, source, asOf } = await getUsdZarRate()
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600')
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ rate, source, asOf, testMode: payfastConfigured() && !payfastConfig().live }))
  } catch (error) {
    console.error('fx:', error)
    sendJson(res, 503, { error: 'The exchange rate is unavailable right now. Please try again shortly.' })
  }
}
