// Shared pricing rules for the shop, cart, quote form and the serverless
// checkout function (api/checkout.js). Keep this file free of browser- or
// Vite-only imports: Node loads it as-is on the server so that the amount a
// customer is charged is always recomputed from the catalogue, never trusted
// from the browser.
import { categories, items, packages } from '../data/catalogue.js'

export { categories }

/** Tier 1 Starter: the entry offer that puts a business online on a Humenera subdomain. */
export const tier1 = {
  setupUsd: 35,
  monthlyUsd: 5,
  commitmentMonths: 12,
  allowance: 'Up to 10 changes OR 10 hours in total, once-off - whichever limit is reached first.',
  includes: [
    'A one-page starter website on yourbusiness.humenera.com',
    'One business email address on your Humenera subdomain',
    'Mobile-friendly layout using a Humenera template',
    'Listing in the Humenera Business Network',
  ],
  excludes: 'No custom domain, extra pages, ecommerce or bespoke features unless quoted separately. Further changes after the allowance are chargeable.',
}

const UNIT_LABELS = {
  once: '',
  month: '/month',
  hour: '/hour',
  person: '/person',
  week: '/week',
  session: '/session',
}

const QTY_LABELS = {
  hour: 'hours',
  person: 'people',
  session: 'sessions',
}

export const MAX_QTY = 50

function fromCatalogueItem(item) {
  const monthly = item.unit === 'month'
  // "From" prices and weekly work need a scoped quote; everything else has a
  // fixed price and can be paid for online.
  const purchasable = !item.from && item.unit !== 'week'
  return {
    id: item.id,
    kind: 'service',
    category: item.category,
    name: item.name,
    description: item.description,
    note: item.note,
    usd: item.usd,
    unit: item.unit,
    from: item.from,
    onceUsd: monthly ? 0 : item.usd,
    monthlyUsd: monthly ? item.usd : 0,
    purchasable,
    maxQty: MAX_QTY,
    qtyLabel: QTY_LABELS[item.unit] || 'qty',
  }
}

function fromPackage(pkg) {
  return {
    id: pkg.id,
    kind: 'package',
    category: 'packages',
    name: pkg.name,
    description: pkg.summary,
    includes: pkg.includes,
    note: pkg.scope,
    usd: pkg.usd,
    unit: 'once',
    from: pkg.from,
    onceUsd: pkg.usd,
    monthlyUsd: 0,
    purchasable: !pkg.from,
    maxQty: 1,
    qtyLabel: 'qty',
  }
}

const tier1Products = [
  {
    id: 'tier1-starter',
    kind: 'tier1',
    category: 'packages',
    name: 'Tier 1 Starter',
    description: `$${tier1.setupUsd} once-off setup, then $${tier1.monthlyUsd}/month for your subdomain and email.`,
    note: tier1.allowance,
    usd: tier1.setupUsd,
    unit: 'once',
    from: false,
    onceUsd: tier1.setupUsd,
    monthlyUsd: tier1.monthlyUsd,
    purchasable: true,
    maxQty: 1,
    qtyLabel: 'qty',
  },
  {
    id: 'tier1-starter-12',
    kind: 'tier1',
    category: 'packages',
    name: 'Tier 1 Starter - 12-month plan',
    description: `Setup fee waived. $${tier1.monthlyUsd}/month with a ${tier1.commitmentMonths}-month commitment.`,
    note: tier1.allowance,
    usd: 0,
    unit: 'once',
    from: false,
    onceUsd: 0,
    monthlyUsd: tier1.monthlyUsd,
    commitmentMonths: tier1.commitmentMonths,
    purchasable: true,
    maxQty: 1,
    qtyLabel: 'qty',
  },
]

export const packageProducts = packages.map(fromPackage)
export const tier1ProductIds = tier1Products.map(p => p.id)
export const serviceProducts = items.map(fromCatalogueItem)

const productIndex = new Map(
  [...tier1Products, ...packageProducts, ...serviceProducts].map(p => [p.id, p]),
)

export function getProduct(id) {
  return productIndex.get(String(id)) || null
}

export function allProducts() {
  return [...productIndex.values()]
}

/** "$25", "From $150", "$15/month", "$25/hour". */
export function priceLabel(product) {
  if (product.kind === 'tier1') {
    return product.onceUsd
      ? `${formatUsd(product.onceUsd)} + ${formatUsd(product.monthlyUsd)}/month`
      : `${formatUsd(product.monthlyUsd)}/month`
  }
  return `${product.from ? 'From ' : ''}${formatUsd(product.usd)}${UNIT_LABELS[product.unit] || ''}`
}

const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 0 })

export function formatUsd(amount) {
  return usdFormatter.format(Number(amount) || 0)
}

const zarFormatter = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatZar(amount) {
  return zarFormatter.format(Number(amount) || 0)
}

function clampQty(qty, product) {
  const n = Math.floor(Number(qty))
  if (!Number.isFinite(n) || n < 1) return 1
  return Math.min(n, product.maxQty)
}

/** Whole cents, so totals never pick up floating-point dust. */
const cents = usd => Math.round(Number(usd) * 100)

/**
 * Turns cart lines ([{ id, qty }]) into priced lines and totals.
 * Unknown ids are dropped; only one Tier 1 option may be in a cart.
 */
export function priceCart(lines) {
  const priced = []
  let tierSeen = false
  for (const line of Array.isArray(lines) ? lines : []) {
    const product = getProduct(line?.id)
    if (!product) continue
    if (product.kind === 'tier1') {
      if (tierSeen) continue
      tierSeen = true
    }
    if (priced.some(p => p.id === product.id)) continue
    const qty = clampQty(line.qty, product)
    priced.push({
      ...product,
      qty,
      onceTotalCents: cents(product.onceUsd) * qty,
      monthlyTotalCents: cents(product.monthlyUsd) * qty,
    })
  }

  const buy = priced.filter(p => p.purchasable)
  const quote = priced.filter(p => !p.purchasable)
  const onceCents = buy.reduce((sum, p) => sum + p.onceTotalCents, 0)
  const monthlyCents = buy.reduce((sum, p) => sum + p.monthlyTotalCents, 0)
  const commitmentMonths = Math.max(0, ...buy.map(p => p.commitmentMonths || 0))

  return {
    lines: priced,
    buy,
    quote,
    onceUsd: onceCents / 100,
    monthlyUsd: monthlyCents / 100,
    // The first month of any monthly service is paid up front with the
    // once-off work; PayFast then bills the monthly amount every month.
    dueTodayUsd: (onceCents + monthlyCents) / 100,
    hasSubscription: monthlyCents > 0,
    commitmentMonths,
    quoteFromUsd: quote.reduce((sum, p) => sum + cents(p.usd) * p.qty, 0) / 100,
  }
}
