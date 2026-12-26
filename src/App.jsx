import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import SEO from './components/SEO'
import Home from './pages/Home'
import { lazyPage as lazy } from './lib/lazyPage'
import { CartProvider, RestoreCart } from './lib/cart'
import { normalizePath } from './lib/seo-routes'

// Route-level code splitting: only the landing page ships in the initial
// bundle. Every other route (and its dependencies, e.g. Supabase for the
// reviews pages) is fetched on demand when the visitor navigates there.
const importers = import.meta.glob(['./pages/*.jsx', '!./pages/Home.jsx'])

/** [path, file in src/pages, props]. Also read by scripts/prerender.mjs. */
const pageRoutes = [
  ['/services', 'Services'],
  ['/digital-solutions', 'DigitalSolutions'],
  ['/business-network', 'BusinessNetwork'],
  ['/sop-library', 'SOPLibrary'],
  ['/ops-manual', 'OpsManual'],
  ['/pricing', 'Pricing'],
  ['/shop', 'Shop'],
  ['/cart', 'Cart'],
  ['/quote', 'Quote'],
  ['/checkout/success', 'CheckoutResult', { outcome: 'success' }],
  ['/checkout/cancelled', 'CheckoutResult', { outcome: 'cancelled' }],
  ['/terms', 'Legal', { page: 'terms' }],
  ['/privacy', 'Legal', { page: 'privacy' }],
  ['/refunds', 'Legal', { page: 'refunds' }],
  ['/acceptable-use', 'Legal', { page: 'acceptable-use' }],
  ['/orders/admin', 'OrdersAdmin'],
  ['/contact', 'Contact'],
  ['/account', 'Account'],
  ['/about', 'About'],
  ['/reviews/admin', 'ReviewAdmin'],
  ['/promos/admin', 'PromoAdmin'],
  ['/digital-card', 'Card'],
]

const pages = Object.fromEntries(
  [...new Set(pageRoutes.map(([, file]) => file)), 'NotFound']
    .map(file => [file, lazy(importers[`./pages/${file}.jsx`])]),
)

/** The src/pages file behind a path, or null for the home page (never split). */
export function pageFileFor(pathname) {
  const path = normalizePath(pathname)
  if (path === '/') return null
  return pageRoutes.find(([route]) => route === path)?.[1] || 'NotFound'
}

/** Loads the code for a path, so its first render needs no loading spinner. */
export async function preloadPage(pathname) {
  const file = pageFileFor(pathname)
  if (file) await pages[file].preload()
}

function RouteFallback() {
  return (
    <div className="route-loading" role="status" aria-label="Loading page">
      <span />
    </div>
  )
}

function App() {
  return (
    <CartProvider>
      <ScrollToTop />
      {/* Single head writer for every route: title, description, robots and
          canonical all come from src/lib/seo-routes.js. */}
      <SEO />
      <Navbar />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          {pageRoutes.map(([path, file, props]) => {
            const Page = pages[file]
            return <Route key={path} path={path} element={<Page {...props} />} />
          })}
          <Route path="*" element={<pages.NotFound />} />
        </Routes>
        <RestoreCart />
      </Suspense>
      <Footer />
    </CartProvider>
  )
}

export default App
