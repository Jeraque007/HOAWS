/**
 * Live USD -> ZAR rate. Prices are set in US dollars, but PayFast only charges
 * in rand, so every checkout converts at the rate fetched here and records it on
 * the order.
 *
 * Primary source: open.er-api.com (free, no key, updated daily).
 * Fallback:       api.frankfurter.app (European Central Bank reference rates).
 * The rate is cached in memory for an hour per serverless instance.
 */
const CACHE_MS = 60 * 60 * 1000
let cached = null

async function fetchJson(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
    if (!response.ok) throw new Error(`${url} answered ${response.status}`)
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}

const sources = [
  async () => {
    const data = await fetchJson('https://open.er-api.com/v6/latest/USD')
    return {
      rate: Number(data?.rates?.ZAR),
      source: 'open.er-api.com',
      asOf: data?.time_last_update_unix ? new Date(data.time_last_update_unix * 1000).toISOString() : new Date().toISOString(),
    }
  },
  async () => {
    const data = await fetchJson('https://api.frankfurter.app/latest?from=USD&to=ZAR')
    return {
      rate: Number(data?.rates?.ZAR),
      source: 'frankfurter.app (ECB)',
      asOf: data?.date ? new Date(`${data.date}T00:00:00Z`).toISOString() : new Date().toISOString(),
    }
  },
]

// A rate outside this band means a source is broken; refuse to charge with it.
const plausible = rate => Number.isFinite(rate) && rate > 5 && rate < 60

export async function getUsdZarRate() {
  if (cached && Date.now() - cached.fetchedAt < CACHE_MS) return cached

  const errors = []
  for (const source of sources) {
    try {
      const result = await source()
      if (!plausible(result.rate)) throw new Error(`implausible rate ${result.rate} from ${result.source}`)
      cached = { ...result, rate: Math.round(result.rate * 10000) / 10000, fetchedAt: Date.now() }
      return cached
    } catch (error) {
      errors.push(error.message)
    }
  }
  throw new Error(`No exchange rate available: ${errors.join('; ')}`)
}

export function usdToZar(usd, rate) {
  return Math.round(Number(usd) * rate * 100) / 100
}
