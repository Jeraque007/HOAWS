import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import SEO from './components/SEO'
import Home from './pages/Home'
import { lazyPage as lazy } from './lib/lazyPage'
import { CartProvider } from './lib/cart'

// Route-level code splitting: only the landing page ships in the initial
// bundle. Every other route (and its dependencies, e.g. Supabase for the
// reviews pages) is fetched on demand when the visitor navigates there.
const Services = lazy(() => import('./pages/Services'))
const DigitalSolutions = lazy(() => import('./pages/DigitalSolutions'))
const BusinessNetwork = lazy(() => import('./pages/BusinessNetwork'))
const SOPLibrary = lazy(() => import('./pages/SOPLibrary'))
const OpsManual = lazy(() => import('./pages/OpsManual'))
const Pricing = lazy(() => import('./pages/Pricing'))
const Contact = lazy(() => import('./pages/Contact'))
const Account = lazy(() => import('./pages/Account'))
const About = lazy(() => import('./pages/About'))
const ReviewAdmin = lazy(() => import('./pages/ReviewAdmin'))
const PromoAdmin = lazy(() => import('./pages/PromoAdmin'))
const Card = lazy(() => import('./pages/Card'))
const Shop = lazy(() => import('./pages/Shop'))
const Cart = lazy(() => import('./pages/Cart'))
const Quote = lazy(() => import('./pages/Quote'))
const CheckoutResult = lazy(() => import('./pages/CheckoutResult'))
const Legal = lazy(() => import('./pages/Legal'))
const OrdersAdmin = lazy(() => import('./pages/OrdersAdmin'))
const NotFound = lazy(() => import('./pages/NotFound'))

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
          <Route path="/services" element={<Services />} />
          <Route path="/digital-solutions" element={<DigitalSolutions />} />
          <Route path="/business-network" element={<BusinessNetwork />} />
          <Route path="/sop-library" element={<SOPLibrary />} />
          <Route path="/ops-manual" element={<OpsManual />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/checkout/success" element={<CheckoutResult outcome="success" />} />
          <Route path="/checkout/cancelled" element={<CheckoutResult outcome="cancelled" />} />
          <Route path="/terms" element={<Legal page="terms" />} />
          <Route path="/privacy" element={<Legal page="privacy" />} />
          <Route path="/refunds" element={<Legal page="refunds" />} />
          <Route path="/acceptable-use" element={<Legal page="acceptable-use" />} />
          <Route path="/orders/admin" element={<OrdersAdmin />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/account" element={<Account />} />
          <Route path="/about" element={<About />} />
          <Route path="/reviews/admin" element={<ReviewAdmin />} />
          <Route path="/promos/admin" element={<PromoAdmin />} />
          <Route path="/digital-card" element={<Card />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </CartProvider>
  )
}

export default App
