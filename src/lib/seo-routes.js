import { siteUrl } from './site'

export const defaultTitle = 'Humenera | Discover · Connect · Grow'
export const defaultDescription =
  'Get your business online on a Humenera subdomain with no domain to buy, plus business services, digital solutions and a network of independent businesses. Prices in US dollars.'

/**
 * Every routable page of the site, keyed by its canonical path.
 *
 * This is the single source of truth for a page's head tags. Both the client
 * (`src/components/SEO.jsx`) and the build-time prerenderer
 * (`scripts/prerender.mjs`) read it, so the canonical URL, title and robots
 * directive Google sees in the raw HTML are always the same ones the app writes
 * once React boots. That agreement is what keeps Search Console from filing real
 * pages under "Alternate page with proper canonical tag".
 */
const routes = {
  '/': {
    title: defaultTitle,
    description: defaultDescription,
  },
  '/services': {
    title: 'Services | Humenera',
    description:
      'Administrative, website, branding, marketing, social media, business support, coaching, and training services from Humenera.',
  },
  '/digital-solutions': {
    title: 'Digital Solutions | Humenera',
    description:
      'Website hosting, business websites, online shops, email, payments, SEO, analytics and website maintenance from Humenera.',
  },
  '/business-network': {
    title: 'Business Network | Humenera',
    description:
      'Discover independent businesses hosted through the Humenera digital network.',
  },
  '/sop-library': {
    title: 'SOP Library | Humenera',
    description:
      'How Humenera works: our process, service standards and what we need from you, plus free business guides, templates and checklists.',
  },
  '/pricing': {
    title: 'Pricing | Humenera',
    description:
      'Humenera prices in US dollars: Tier 1 Starter on a Humenera subdomain from $5/month, website packages from $150, and add-on services.',
  },
  '/contact': {
    title: 'Contact Humenera',
    description:
      'Contact Humenera for service enquiries, quotes, digital solutions and business support.',
  },
  '/account': {
    title: 'Account | Humenera',
    description: 'Customer account and saved order access for Humenera.',
    robots: 'noindex, follow',
  },
  '/shop': {
    title: 'Shop | Humenera',
    description:
      'Buy websites, branding, social media, SEO and monthly services at fixed US-dollar prices, or add larger work to a free quote request.',
  },
  '/quote': {
    title: 'Request a Quote | Humenera',
    description: 'Tell Humenera what your business needs and get a clear quote in US dollars.',
  },
  '/cart': {
    title: 'Your Cart | Humenera',
    description: 'Review your Humenera order and pay securely with PayFast.',
    robots: 'noindex, nofollow',
  },
  '/checkout/success': {
    title: 'Thank You | Humenera',
    description: 'Your Humenera order.',
    robots: 'noindex, nofollow',
  },
  '/checkout/cancelled': {
    title: 'Payment Cancelled | Humenera',
    description: 'Your Humenera payment was cancelled.',
    robots: 'noindex, nofollow',
  },
  '/terms': {
    title: 'Terms of Service | Humenera',
    description: 'The terms that apply to Humenera services, Tier 1 Starter, subdomains, subscriptions and payments.',
  },
  '/privacy': {
    title: 'Privacy Policy | Humenera',
    description: 'How Humenera collects, uses and protects personal information under POPIA.',
  },
  '/refunds': {
    title: 'Refund & Cancellation Policy | Humenera',
    description: 'How cancellations and refunds work for Humenera once-off and monthly services.',
  },
  '/acceptable-use': {
    title: 'Acceptable Use Policy | Humenera',
    description: 'Rules for websites, email and listings hosted on Humenera subdomains.',
  },
  '/about': {
    title: 'About Humenera',
    description:
      'Learn who Humenera is, what we offer and how our connected business support ecosystem works.',
  },
  '/digital-card': {
    title: 'Digital Card | Humenera',
    description:
      'Save, call, and connect with Humenera from one digital business card.',
    image: '/brand/og-card.jpg',
    imageAlt: 'Humenera business card for Sylvana Ellis',
  },
  // Private workspaces. They are reachable only by typing the URL, so they are
  // noindex on top of the X-Robots-Tag header set in vercel.json.
  '/reviews/admin': {
    title: 'Review moderation | Humenera',
    description: 'Private workspace for moderating client reviews.',
    robots: 'noindex, nofollow',
  },
  '/orders/admin': {
    title: 'Orders & quotes | Humenera',
    description: 'Private workspace for orders and quote requests.',
    robots: 'noindex, nofollow',
  },
  '/ops-manual': {
    title: 'Operations manual | Humenera',
    description: 'Private operations manual for the Humenera team.',
    robots: 'noindex, nofollow',
  },
  '/promos/admin': {
    title: 'Announcement popup | Humenera',
    description: 'Private workspace for the home page announcement popup.',
    robots: 'noindex, nofollow',
  },
}

/** The paths the prerenderer turns into real HTML files under dist/. */
export const routePaths = Object.keys(routes)

/**
 * Collapses every spelling of a path ("/services/", "//services", "/SERVICES")
 * onto one form, so a trailing slash or a stray capital can never make the app
 * disagree with itself about which URL is canonical.
 */
export function normalizePath(pathname) {
  return (pathname || '/').replace(/\/+$/, '').toLowerCase() || '/'
}

/**
 * Head tags for a pathname.
 *
 * Anything that is not a real page (typos, crawler probes, whatever the SPA
 * catch-all rewrite serves) deliberately comes back with `canonical: null` and
 * `noindex`: without a canonical pointing at the home page, those URLs can never
 * be filed as a duplicate of a page that should be indexed.
 */
export function resolveRouteMeta(pathname) {
  const path = normalizePath(pathname)
  const entry = routes[path]

  if (!entry) {
    return {
      path: null,
      known: false,
      title: defaultTitle,
      description: defaultDescription,
      robots: 'noindex, nofollow',
      canonical: null,
    }
  }

  return {
    path,
    known: true,
    title: entry.title,
    description: entry.description,
    robots: entry.robots || 'index, follow',
    image: entry.image || null,
    imageAlt: entry.imageAlt || null,
    canonical: `${siteUrl}${path === '/' ? '/' : path}`,
  }
}
